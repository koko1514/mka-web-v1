export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const quotations = await executeOdoo("sale.order", "search_read", [
      [
        [
          ["state", "in", ["draft", "sent"]],
        ],
      ],
      {
        fields: ["name", "partner_id", "date_order", "amount_total", "state"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(quotations);
  } catch (error) {
    console.error("API Error Quotations:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.partner_id || !body.lines || body.lines.length === 0) {
      return NextResponse.json(
        { error: "Pelanggan dan Produk harus diisi!" },
        { status: 400 },
      );
    }

    const orderLines = body.lines.map((item) => {
      return [
        0, 0,
        {
          product_id: parseInt(item.product_id),
          product_uom_qty: parseFloat(item.qty),
        },
      ];
    });

    const newQuotationId = await executeOdoo("sale.order", "create", [
      [
        {
          partner_id: parseInt(body.partner_id),
          order_line: orderLines,
        },
      ],
    ]);

    return NextResponse.json({
      success: true,
      message: "Penawaran (Quotation) berhasil dibuat!",
      quotation_id: newQuotationId,
    });
  } catch (error) {
    console.error("API Error Create Quotation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
