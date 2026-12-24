import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Ambil data MO untuk mengecek state dan qty
    const mo = await executeOdoo("mrp.production", "read", [
      [[id], ["product_qty", "state"]],
      {}
    ]);

    if (!mo || mo.length === 0) throw new Error("MO tidak ditemukan");

    // Pastikan qty_producing diisi penuh sebelum selesai
    if (mo[0].state !== "done") {
        await executeOdoo("mrp.production", "write", [
            [[id], { qty_producing: mo[0].product_qty }]
        ]);
    }

    // Selesaikan MO
    const produceContext = { skip_backorder: true, skip_consumption: true };
    await executeOdoo("mrp.production", "button_mark_done", [
      [[id]],
      { context: produceContext }
    ]);

    return NextResponse.json({
      success: true,
      message: "Proyek produksi berhasil diselesaikan!",
    });
  } catch (error) {
    console.error("API Error Project Produce:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
