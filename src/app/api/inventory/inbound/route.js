export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const inbound = await executeOdoo("stock.picking", "search_read", [
      [
        // 1. Kurung siku Argumen
        [
          // 2. Kurung siku Domain/Filter
          ["picking_type_code", "=", "incoming"], // 3. Filter khusus barang masuk (Receipts)
        ],
      ],
      {
        // origin = Dokumen asal (misal: PO/Pesanan Pembelian)
        fields: ["name", "partner_id", "scheduled_date", "origin", "state"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(inbound);
  } catch (error) {
    console.error("API Error Inbound:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
