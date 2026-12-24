export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Tarik daftar kontak/pelanggan (maksimal 100 agar tidak berat)
    const customers = await executeOdoo("res.partner", "search_read", [
      [
        [
          ["name", "!=", "Administrator"],
          ["name", "!=", "My Company"],
          ["type", "=", "contact"],
          ["supplier_rank", "=", 0],
        ],
      ],
      { fields: ["id", "name"], limit: 100, order: "name asc" },
    ]);

    // 2. Tarik daftar produk yang bisa dijual (sale_ok = true)
    const products = await executeOdoo("product.product", "search_read", [
      [
        // 1. Pembungkus Argumen
        [
          // 2. Pembungkus Domain (Daftar Filter)
          ["sale_ok", "=", true], // 3. Kondisi: Hanya produk yang bisa dijual
        ],
      ],
      { fields: ["id", "name", "list_price"], limit: 100, order: "name asc" },
    ]);

    return NextResponse.json({ customers, products });
  } catch (error) {
    console.error("API Error Fetch Form Data:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
