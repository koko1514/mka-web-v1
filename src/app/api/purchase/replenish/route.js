import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request) {
  try {
    const body = await request.json();
    const { partner_id, product_id, qty, price } = body;

    if (!partner_id || !product_id || !qty) {
      return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
    }

    let finalPrice = parseFloat(price || 0);

    // Jika harga 0, coba ambil standard_price (Cost) dari Odoo
    if (finalPrice <= 0) {
      const productData = await executeOdoo("product.product", "search_read", [
        [[["id", "=", parseInt(product_id)]]],
        { fields: ["standard_price"] },
      ]);
      if (productData && productData.length > 0) {
        finalPrice = productData[0].standard_price || 0;
      }
    }

    // 1. Buat Purchase Order (Draft)
    const poId = await executeOdoo("purchase.order", "create", [
      [
        {
          partner_id: parseInt(partner_id),
          order_line: [
            [
              0,
              0,
              {
                product_id: parseInt(product_id),
                product_qty: parseFloat(qty),
                price_unit: finalPrice,
                date_planned: new Date().toISOString().split("T")[0],
              },
            ],
          ],
        },
      ],
    ]);

    // 2. Konfirmasi PO secara otomatis agar langsung jadi Purchase Order (bukan RFQ)
    await executeOdoo("purchase.order", "button_confirm", [[poId]]);

    return NextResponse.json({
      success: true,
      message: "Purchase Order (PO) berhasil dibuat dan dikonfirmasi!",
      po_id: poId,
    });
  } catch (error) {
    console.error("API Error Replenish:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
