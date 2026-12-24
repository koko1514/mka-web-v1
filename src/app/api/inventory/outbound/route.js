export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const outbound = await executeOdoo("stock.picking", "search_read", [
      [
        // 1. Kurung siku Argumen
        [
          // 2. Kurung siku Domain/Filter
          ["picking_type_code", "=", "outgoing"], // 3. Filter khusus barang keluar (Delivery Orders)
        ],
      ],
      {
        // origin = Dokumen asal (misal: SO / Sales Order)
        fields: ["name", "partner_id", "scheduled_date", "origin", "state"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(outbound);
  } catch (error) {
    console.error("API Error Outbound:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
