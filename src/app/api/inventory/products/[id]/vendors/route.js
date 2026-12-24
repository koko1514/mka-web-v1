import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const productId = parseInt(rawId);

    if (isNaN(productId)) {
      return NextResponse.json({ error: "ID Produk tidak valid" }, { status: 400 });
    }

    // Ambil Supplier Info untuk produk ini
    const vendors = await executeOdoo("product.supplierinfo", "search_read", [
      [[["product_tmpl_id", "=", productId]]], // Biasanya di Odoo, supplierinfo nempel di template
      {
        fields: ["partner_id", "price", "delay", "min_qty", "currency_id"],
      },
    ]);

    // Jika tidak ketemu di product_tmpl_id, coba cek apakah productId itu sendiri adalah template_id
    // Di search_read sebelumnya kita asumsikan productId adalah template_id. 
    // Jika productId adalah variant, kita perlu ambil template_id-nya dulu.
    
    let finalVendors = vendors;
    if (vendors.length === 0) {
        const product = await executeOdoo("product.product", "search_read", [
            [[["id", "=", productId]]],
            { fields: ["product_tmpl_id"] }
        ]);
        if (product && product.length > 0) {
            const tmplId = product[0].product_tmpl_id[0];
            finalVendors = await executeOdoo("product.supplierinfo", "search_read", [
                [[["product_tmpl_id", "=", tmplId]]],
                { fields: ["partner_id", "price", "delay", "min_qty", "currency_id"] }
            ]);
        }
    }

    return NextResponse.json(finalVendors);
  } catch (error) {
    console.error("API Error Fetch Vendors:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
