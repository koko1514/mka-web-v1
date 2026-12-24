export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const boms = await executeOdoo("mrp.bom", "search_read", [
      [
        // 1. Kurung siku Argumen
        [], // 2. Kurung siku Domain/Filter kosong (Ambil SEMUA resep)
      ],
      {
        // product_tmpl_id = Nama Produk Jadi, code = Referensi (Opsional), product_qty = Jumlah Jadi
        fields: ["product_tmpl_id", "code", "product_qty", "type"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(boms);
  } catch (error) {
    console.error("API Error BoM:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
