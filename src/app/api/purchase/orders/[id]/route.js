import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const orderId = parseInt(rawId);

    if (isNaN(orderId)) {
      return NextResponse.json({ error: "ID PO tidak valid" }, { status: 400 });
    }

    // 1. Ambil Data Utama PO
    const orders = await executeOdoo("purchase.order", "search_read", [
      [[["id", "=", orderId]]],
      {
        fields: [
          "name",
          "partner_id",
          "date_order",
          "date_planned",
          "amount_untaxed",
          "amount_tax",
          "amount_total",
          "state",
          "invoice_status",
          "order_line",
          "notes",
          "origin",
        ],
      },
    ]);

    if (!orders || orders.length === 0) {
      return NextResponse.json({ error: "PO tidak ditemukan" }, { status: 404 });
    }

    const order = orders[0];

    // 2. Ambil Detail Baris Pesanan (Order Lines)
    if (order.order_line && order.order_line.length > 0) {
      const lines = await executeOdoo("purchase.order.line", "search_read", [
        [[["id", "in", order.order_line]]],
        {
          fields: [
            "product_id",
            "name",
            "product_qty",
            "product_uom",
            "price_unit",
            "price_subtotal",
          ],
        },
      ]);
      order.order_line_details = lines;
    } else {
      order.order_line_details = [];
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("API Error Purchase Order Detail:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
