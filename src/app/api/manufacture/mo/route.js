export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const orders = await executeOdoo("mrp.production", "search_read", [
      [
        // 1. Kurung siku Argumen
        [], // 2. Kurung siku Domain/Filter kosong (Ambil SEMUA perintah kerja)
      ],
      {
        // name = Nomor MO (WH/MO/...), product_id = Produk yang dirakit, product_qty = Jumlah, state = Status produksi
        fields: ["id", "name", "product_id", "product_qty", "date_start", "state"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(orders);
  } catch (error) {
    console.error("API Error Manufacturing Orders:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
