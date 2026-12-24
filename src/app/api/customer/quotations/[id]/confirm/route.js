import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const qid = parseInt(id);

    if (isNaN(qid)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Panggil action_confirm di Odoo
    // Struktur Odoo 18: [ [ids], {} ]
    await executeOdoo("sale.order", "action_confirm", [
      [qid],
    ]);

    return NextResponse.json({
      success: true,
      message: "Penawaran berhasil dikonfirmasi menjadi Pesanan (Sales Order)!",
    });
  } catch (error) {
    console.error("API Error Confirm Quotation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
