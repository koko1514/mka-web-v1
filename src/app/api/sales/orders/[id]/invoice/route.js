export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // 1. Ambil data Sales Order (Bungkus: [[ids, fields], {}])
    const orderData = await executeOdoo("sale.order", "read", [
      [[id], ["partner_id", "order_line", "name"]],
      {},
    ]);
    if (!orderData || orderData.length === 0) {
      throw new Error("Sales Order tidak ditemukan");
    }
    const order = orderData[0];

    // 2. Ambil detail Order Lines (Bungkus: [[ids, fields], {}])
    const lineData = await executeOdoo("sale.order.line", "read", [
      [order.order_line, ["product_id", "product_uom_qty", "price_unit", "name", "tax_id"]],
      {},
    ]);

    // 3. Siapkan baris invoice (Invoice Lines)
    const invoiceLines = lineData.map((line) => [
      0,
      0,
      {
        product_id: line.product_id[0],
        quantity: line.product_uom_qty,
        price_unit: line.price_unit,
        name: line.name,
        tax_ids: [[6, 0, line.tax_id]],
        sale_line_ids: [[6, 0, [line.id]]], 
      },
    ]);

    // 4. Buat Draft Invoice (Bungkus: [[vals], {}])
    const invoiceId = await executeOdoo("account.move", "create", [
      [
        {
          move_type: "out_invoice",
          partner_id: order.partner_id[0],
          invoice_origin: order.name,
          invoice_line_ids: invoiceLines,
        },
      ],
      {},
    ]);

    // 5. Konfirmasi (Post) Invoice tersebut agar statusnya bukan Draft lagi
    await executeOdoo("account.move", "action_post", [[invoiceId], {}]);

    return NextResponse.json({
      success: true,
      message: "Invoice berhasil dibuat dan dikonfirmasi (Posted).",
      invoiceId: invoiceId,
    });
  } catch (error) {
    console.error("API Error Create Invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
