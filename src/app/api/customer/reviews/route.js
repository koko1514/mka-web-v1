import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";
import { getSession } from "@/lib/session";

export async function POST(request) {
  try {
    const session = await getSession(request);
    if (session?.kind !== "customer" || !session.partnerId) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    const body = await request.json();
    const order = String(body.order ?? "").trim();
    const comment = String(body.comment ?? "").trim().slice(0, 2000);
    const rating = Number(body.rating);

    if (!order || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Penilaian belum lengkap" }, { status: 400 });
    }

    // Pelanggan hanya boleh menilai pesanannya sendiri.
    const [found] = await executeOdoo("sale.order", "search_read", [
      [[["name", "=", order], ["partner_id", "=", session.partnerId]]],
      { fields: ["id"], limit: 1 },
    ]);
    if (!found) {
      return NextResponse.json({ error: "Pesanan tidak ditemukan" }, { status: 404 });
    }

    // Penilaian disimpan sebagai catatan di pesanan penjualan.
    await executeOdoo("sale.order", "message_post", [
      [[found.id]],
      { body: `Penilaian pelanggan: ${rating}/5. ${comment}` },
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Gagal menyimpan penilaian:", error);
    return NextResponse.json({ error: "Gagal menyimpan penilaian" }, { status: 500 });
  }
}
