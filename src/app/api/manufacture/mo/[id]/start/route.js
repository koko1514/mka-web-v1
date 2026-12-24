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

    // 1. Ambil data MO untuk cek status
    const orderData = await executeOdoo("mrp.production", "read", [
      [[id], ["state", "product_qty"]],
      {}
    ]);

    if (!orderData || orderData.length === 0) {
      throw new Error("MO tidak ditemukan");
    }
    const state = orderData[0].state;

    if (state === "draft") {
      // Jika draft, konfirmasi MO
      await executeOdoo("mrp.production", "action_confirm", [
        [[id]], 
      ]);
    } else {
      // Jika sudah confirmed, jalankan action_assign (Check Availability)
      await executeOdoo("mrp.production", "action_assign", [
        [[id]], 
      ]);
    }

    // 2. Untuk memindahkan ke "In Progress", kita perlu nilai qty_producing > 0
    // Kita set ke 0.1 agar status berubah ke 'progress' namun tidak langsung ke 'to_close'
    await executeOdoo("mrp.production", "write", [
      [[id], { qty_producing: 0.1 }]
    ]);

    return NextResponse.json({
      success: true,
      message: "Produksi dimulai (In Progress).",
    });
  } catch (error) {
    console.error("API Error MO Start:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
