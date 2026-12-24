export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const orderLines = await executeOdoo("sale.order.line", "search_read", [
      [
        [
          ["state", "in", ["sale", "done"]],
        ],
      ],
      {
        fields: ["product_template_id", "order_id"],
        limit: 10,
        order: "create_date desc",
      },
    ]);

    const orderIds = orderLines.map(line => line.order_id[0]);

    const orders = await executeOdoo("sale.order", "search_read", [
      [
        [
          ["id", "in", orderIds],
        ],
      ],
      {
        fields: ["id", "signature"],
      },
    ]);

    return NextResponse.json({
        orderLines,
        orders
    });

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
