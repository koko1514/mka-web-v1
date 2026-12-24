export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const products = await executeOdoo("product.template", "search_read", [
      [
        // 1. Kurung siku pembungkus Argumen
        [], // 2. Kurung siku Domain/Filter kosong (Ambil SEMUA produk)
      ],
      {
        // default_code = SKU/Kode Barang, qty_available = Stok Real-time, uom_id = Satuan (Pcs/Kg/Meter)
        fields: [
          "name",
          "default_code",
          "list_price",
          "qty_available",
          "uom_id",
          "type",
        ],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(products);
  } catch (error) {
    console.error("API Error Master Data Produk:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
