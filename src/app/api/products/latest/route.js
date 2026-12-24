export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Tarik baris pesanan penjualan (sale.order.line) terbaru yang sudah dikonfirmasi
    const orderLines = await executeOdoo("sale.order.line", "search_read", [
      [
        [
          ["state", "in", ["sale", "done"]],
        ],
      ],
      {
        fields: ["product_template_id", "order_id"],
        limit: 50, // Tarik agak banyak untuk mencari yang unik
        order: "create_date desc",
      },
    ]);

    if (!orderLines || orderLines.length === 0) {
        return NextResponse.json([]);
    }

    // 2. Ekstrak ID product_template yang unik dan korelasikan dengan order_id
    const uniqueTemplateIds = [];
    const orderIdsMap = {}; // Menghubungkan product_template_id dengan order_id
    for (const line of orderLines) {
        // product_template_id formatnya [ID, "Nama"]
        const templateId = line.product_template_id[0];
        const orderId = line.order_id[0];
        
        if (!uniqueTemplateIds.includes(templateId)) {
            uniqueTemplateIds.push(templateId);
            orderIdsMap[templateId] = orderId;
        }
    }

    if (uniqueTemplateIds.length === 0) {
        return NextResponse.json([]);
    }

    // 3. Tarik detail produk dari product.template (tapi bukan gambarnya)
    const products = await executeOdoo("product.template", "search_read", [
      [
        [
          ["id", "in", uniqueTemplateIds],
        ],
      ],
      {
        fields: ["id", "name", "description_sale"],
      },
    ]);

    // 4. Tarik data signature dari sale.order
    const orderIds = Object.values(orderIdsMap);
    const orders = await executeOdoo("sale.order", "search_read", [
      [
        [
          ["id", "in", orderIds],
        ],
      ],
      {
        fields: ["id", "signature"],
      },
    ]);

    // 5. Gabungkan data: Produk Odoo dengan Gambar Signature dari Sales Order
    const sortedProducts = uniqueTemplateIds.map(id => {
        const p = products.find(prod => prod.id === id);
        if (!p) return null; // Produk mungkin sudah didelete/inactive
        
        const oId = orderIdsMap[id];
        const orderInfo = orders.find(o => o.id === oId);
        
        return {
            id: p.id,
            name: p.name,
            description_sale: p.description_sale,
            // Kita inject signature ke property image_512 supaya Front-end tidak perlu diganti
            image_512: orderInfo ? orderInfo.signature : false 
        }
    }).filter(Boolean); // filter(Boolean) juga membuang produk yang sudah dihapus/inactive

    // Ambil maksimal 3 produk teratas yang valid
    const finalProducts = sortedProducts.slice(0, 3);

    return NextResponse.json(finalProducts);

  } catch (error) {
    console.error("API Error Fetch Latest Products:", error);
    return NextResponse.json({ error: "Gagal memuat produk" }, { status: 500 });
  }
}
