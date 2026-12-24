export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const scraps = await executeOdoo("stock.scrap", "search_read", [
      [
        [], // Ambil semua data barang afkir (scrap)
      ],
      {
        // name = Nomor Referensi (SP/...), product_id = Barang yang rusak, scrap_qty = Jumlah, date_done = Tanggal eksekusi
        fields: [
          "name",
          "product_id",
          "scrap_qty",
          "product_uom_id",
          "date_done",
          "state",
        ],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(scraps);
  } catch (error) {
    console.error("API Error Scrap Management:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
