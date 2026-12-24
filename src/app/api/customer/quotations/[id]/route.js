import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { executeOdoo } from "@/lib/odoo";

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

    const records = await executeOdoo("sale.order", "search_read", [
      [
        [
          ["id", "=", id],
          ["partner_id", "=", session.partnerId],
          ["state", "in", ["sent", "sale", "done"]],
        ],
      ],
      {
        fields: [
          "name",
          "date_order",
          "amount_untaxed",
          "amount_tax",
          "amount_total",
          "state",
          "order_line",
        ],
        limit: 1,
      },
    ]);

    if (!records || records.length === 0) {
      return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });
    }

    const quotation = records[0];

    if (quotation.order_line && quotation.order_line.length > 0) {
      const lines = await executeOdoo("sale.order.line", "search_read", [
        [[["id", "in", quotation.order_line]]],
        {
          fields: ["product_id", "name", "product_uom_qty", "price_unit", "price_subtotal"],
        },
      ]);
      quotation.lines = lines;
    } else {
      quotation.lines = [];
    }

    return NextResponse.json(quotation);
  } catch (error) {
    console.error("API Error Customer Quotation Detail:", error);
    return NextResponse.json({ error: "Gagal memuat data" }, { status: 500 });
  }
}
