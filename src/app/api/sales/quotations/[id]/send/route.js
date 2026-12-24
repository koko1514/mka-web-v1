import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id } = await params;

    // Perbaikan wrapping untuk Odoo 18: [[[id], { vals }], {}]
    await executeOdoo("sale.order", "write", [
      [[parseInt(id)], { state: "sent" }],
      {},
    ]);

    return NextResponse.json({
      success: true,
      message: "Quotation berhasil ditandai sebagai 'Sent' dan sekarang muncul di profil pelanggan.",
    });
  } catch (error) {
    console.error("API Error Send Quotation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
