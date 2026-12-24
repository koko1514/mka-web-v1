export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Perbaikan wrapping: [[ids, vals], kwargs]
    const result = await executeOdoo("sale.order", "write", [[[id], { state: "cancel" }], {}]);

    return NextResponse.json({
      success: true,
      message: "Sales Order berhasil dibatalkan.",
      result,
    });
  } catch (error) {
    console.error("API Error Cancel SO:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
