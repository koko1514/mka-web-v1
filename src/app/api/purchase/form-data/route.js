export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Tarik daftar Vendor (Supplier)
    const vendors = await executeOdoo("res.partner", "search_read", [
      [
        [
          ["name", "!=", "Administrator"],
          ["name", "!=", "My Company"],
          ["type", "=", "contact"],
          ["supplier_rank", ">", 0],
        ],
      ],
      { fields: ["id", "name"], limit: 100, order: "name asc" },
    ]);

    // 2. Tarik daftar produk yang bisa dibeli (purchase_ok = true)
    const products = await executeOdoo("product.product", "search_read", [
      [
        [
          ["purchase_ok", "=", true],
        ],
      ],
      { fields: ["id", "name", "list_price"], limit: 100, order: "name asc" },
    ]);

    return NextResponse.json({ vendors, products });
  } catch (error) {
    console.error("API Error Fetch Purchase Form Data:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
