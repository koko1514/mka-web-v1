export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const payments = await executeOdoo("account.payment", "search_read", [
      [
        [], // Ambil semua riwayat transaksi pembayaran masuk & keluar
      ],
      {
        // name = Referensi, date = Tanggal, payment_type = Inbound (Masuk) / Outbound (Keluar), partner_id = Pelanggan/Supplier, amount = Jumlah Uang
        fields: [
          "name",
          "date",
          "payment_type",
          "partner_id",
          "amount",
          "state",
        ],
        limit: 50,
        order: "date desc, id desc", // Urutkan dari transaksi terbaru
      },
    ]);

    return NextResponse.json(payments);
  } catch (error) {
    console.error("API Error Bank & Cash:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
