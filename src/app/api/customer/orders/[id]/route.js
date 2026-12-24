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

    // Ambil data Sales Order
    const orders = await executeOdoo("sale.order", "search_read", [
      [
        [
          ["id", "=", id],
          ["partner_id", "=", session.partnerId],
          ["state", "in", ["sale", "done"]],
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
          "delivery_status",
        ],
        limit: 1,
      },
    ]);

    if (!orders || orders.length === 0) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    const order = orders[0];

    // Ambil detail baris pesanan
    if (order.order_line && order.order_line.length > 0) {
      const lines = await executeOdoo("sale.order.line", "search_read", [
        [[["id", "in", order.order_line]]],
        {
          fields: ["product_id", "name", "product_uom_qty", "price_unit", "price_subtotal"],
        },
      ]);
      order.lines = lines;
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("API Error Customer Order Detail:", error);
    return NextResponse.json({ error: "Gagal memuat data" }, { status: 500 });
  }
}
