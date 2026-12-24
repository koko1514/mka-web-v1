export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const workcenters = await executeOdoo("mrp.workcenter", "search_read", [
      [
        [], // Ambil semua stasiun kerja
      ],
      {
        // name = Nama Stasiun, code = Kode, time_efficiency = Efisiensi Waktu (%), costs_hour = Biaya Operasional per Jam
        fields: ["name", "code", "time_efficiency", "costs_hour"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(workcenters);
  } catch (error) {
    console.error("API Error Work Centers:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
