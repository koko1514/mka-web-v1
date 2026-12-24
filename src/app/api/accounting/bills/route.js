export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const bills = await executeOdoo("account.move", "search_read", [
      [
        [
          ["move_type", "=", "in_invoice"], // Filter khusus tagihan dari Supplier (Vendor Bills)
        ],
      ],
      {
        // amount_total = Total Tagihan, amount_residual = Sisa Hutang kita ke supplier
        fields: [
          "name",
          "partner_id",
          "invoice_date",
          "amount_total",
          "amount_residual",
          "state",
          "payment_state",
        ],
        limit: 50,
        order: "invoice_date desc, id desc",
      },
    ]);

    return NextResponse.json(bills);
  } catch (error) {
    console.error("API Error Vendor Bills:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
