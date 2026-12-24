export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const customers = await executeOdoo("res.partner", "search_read", [
      [
        [
          ["name", "!=", "Administrator"],
          ["name", "!=", "My Company"],
          ["type", "=", "contact"],
          ["supplier_rank", "=", 0],
        ],
      ],
      {
        fields: ["name", "email", "phone", "city"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(customers);
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
