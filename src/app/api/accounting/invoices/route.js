export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const invoices = await executeOdoo("account.move", "search_read", [
      [
        [
          ["move_type", "=", "out_invoice"], // Hanya ambil tagihan untuk pelanggan
        ],
      ],
      {
        // amount_total = Total Tagihan, amount_residual = Sisa Piutang (Kekurangan bayar)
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
        order: "invoice_date desc, id desc", // Urutkan dari tanggal terbaru
      },
    ]);

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("API Error Accounting Invoices:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
