export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

// POST /api/accounting/invoices/[id]/send
// Mengkonfirmasi (post) invoice jika masih draft, lalu tandai sebagai "sent"
export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Ambil state invoice saat ini
    const invoices = await executeOdoo("account.move", "search_read", [
      [[["id", "=", id]]],
      { fields: ["state"], limit: 1 },
    ]);

    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ error: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const invoice = invoices[0];

    // Jika masih draft, post dulu
    if (invoice.state === "draft") {
      await executeOdoo("account.move", "action_post", [[id], {}]);
    }

    // Tandai sebagai sent agar bisa dilihat oleh customer di dashboard
    await executeOdoo("account.move", "write", [
      [[id], { is_move_sent: true }],
      {},
    ]);

    return NextResponse.json({
      success: true,
      message: "Invoice berhasil dikonfirmasi dan dikirim ke pelanggan.",
    });
  } catch (error) {
    console.error("API Error Send Invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
