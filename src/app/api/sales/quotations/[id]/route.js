export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // 1. Ambil data Quotation (sale.order)
    const records = await executeOdoo("sale.order", "search_read", [
      [[["id", "=", id]]],
      {
        fields: [
          "name",
          "partner_id",
          "partner_invoice_id",
          "partner_shipping_id",
          "date_order",
          "validity_date",
          "payment_term_id",
          "state",
          "amount_untaxed",
          "amount_tax",
          "amount_total",
          "order_line",
          "invoice_ids",
        ],
        limit: 1,
      },
    ]);

    if (!records || records.length === 0) {
      return NextResponse.json(
        { error: "Penawaran tidak ditemukan" },
        { status: 404 }
      );
    }

    const quotation = records[0];

    // 2. Jika ada Order Lines, ambil detail produknya
    if (quotation.order_line && quotation.order_line.length > 0) {
      const lines = await executeOdoo("sale.order.line", "search_read", [
        [[["id", "in", quotation.order_line]]],
        {
          fields: [
            "product_id",
            "name",
            "product_uom_qty",
            "price_unit",
            "tax_id",
            "price_subtotal",
          ],
        },
      ]);
      quotation.order_line_details = lines;
    } else {
      quotation.order_line_details = [];
    }

    return NextResponse.json(quotation);
  } catch (error) {
    console.error("API Error Quotation Detail:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
