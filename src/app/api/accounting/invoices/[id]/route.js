export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  const { id } = await params;

  try {
    // 1. Fetch Invoice Header
    const invoices = await executeOdoo("account.move", "search_read", [
      [[["id", "=", parseInt(id)]]],
      {
        fields: [
          "name",
          "partner_id",
          "invoice_date",
          "invoice_date_due",
          "amount_total",
          "amount_untaxed",
          "amount_tax",
          "amount_residual",
          "state",
          "payment_state",
          "is_move_sent",
          "invoice_line_ids",
        ],
        limit: 1,
      },
    ]);

    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const invoice = invoices[0];

    // 2. Fetch Invoice Lines
    if (invoice.invoice_line_ids && invoice.invoice_line_ids.length > 0) {
      const lines = await executeOdoo("account.move.line", "search_read", [
        [[["id", "in", invoice.invoice_line_ids]]],
        {
          fields: ["product_id", "name", "quantity", "price_unit", "price_subtotal", "tax_ids"],
        },
      ]);
      
      // Filter out lines that are not products (e.g. tax lines if any, though invoice_line_ids usually only has the products)
      // and ensure we only have valid data
      invoice.invoice_line_details = lines.filter(line => line.product_id);
    } else {
      invoice.invoice_line_details = [];
    }

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("API Error Single Invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
