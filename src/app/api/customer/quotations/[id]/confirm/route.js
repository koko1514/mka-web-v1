import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const session = await getSession(request);
    if (session?.kind !== "customer" || !session.partnerId) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const { id } = await params;
    const qid = parseInt(id);

    if (isNaN(qid)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Hanya penawaran milik pelanggan ini yang sudah dikirim yang boleh dikonfirmasi
    const allowed = await executeOdoo("sale.order", "search_count", [
      [
        [
          ["id", "=", qid],
          ["partner_id", "=", session.partnerId],
          ["state", "=", "sent"],
        ],
      ],
    ]);
    if (!allowed) {
      return NextResponse.json(
        { error: "Penawaran tidak ditemukan" },
        { status: 404 }
      );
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
    return NextResponse.json({ error: "Gagal mengonfirmasi penawaran" }, { status: 500 });
  }
}
