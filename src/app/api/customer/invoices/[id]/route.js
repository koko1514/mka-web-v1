import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const session = await getSession(request);
    if (session?.kind !== "customer" || !session.partnerId) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Ambil data Invoice
    const invoices = await executeOdoo("account.move", "search_read", [
      [
        [
          ["id", "=", id],
          ["partner_id", "=", session.partnerId],
          ["move_type", "=", "out_invoice"],
          ["state", "=", "posted"],
        ],
      ],
      {
        fields: [
          "name",
          "invoice_date",
          "invoice_date_due",
          "amount_untaxed",
          "amount_tax",
          "amount_total",
          "payment_state",
          "invoice_line_ids",
        ],
        limit: 1,
      },
    ]);

    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ error: "Tagihan tidak ditemukan" }, { status: 404 });
    }

    const invoice = invoices[0];

    // Ambil detail baris tagihan
    if (invoice.invoice_line_ids && invoice.invoice_line_ids.length > 0) {
      const lines = await executeOdoo("account.move.line", "search_read", [
        [[["id", "in", invoice.invoice_line_ids], ["display_type", "not in", ["line_section", "line_note"]]]],
        {
          fields: ["product_id", "name", "quantity", "price_unit", "price_subtotal"],
        },
      ]);
      invoice.lines = lines;
    }

    return NextResponse.json(invoice);
  } catch (error) {
    console.error("API Error Customer Invoice Detail:", error);
    return NextResponse.json({ error: "Gagal memuat data" }, { status: 500 });
  }
}
