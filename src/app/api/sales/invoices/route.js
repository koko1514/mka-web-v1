export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const invoices = await executeOdoo("account.move", "search_read", [
      [
        // 1. Kurung siku Argumen
        [
          // 2. Kurung siku Domain
          ["move_type", "=", "out_invoice"], // 3. Filter: Hanya ambil Customer Invoices
        ],
      ],
      {
        // payment_state akan memberi tahu kita apakah sudah lunas atau belum
        fields: [
          "name",
          "partner_id",
          "invoice_date",
          "invoice_date_due",
          "amount_total",
          "amount_residual",
          "state",
          "payment_state",
        ],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("API Error Invoices:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
