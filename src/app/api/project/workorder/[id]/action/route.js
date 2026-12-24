import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const woId = parseInt(rawId);
    const { action } = await request.json();

    if (isNaN(woId)) {
      return NextResponse.json({ error: "ID WO tidak valid" }, { status: 400 });
    }

    let method = "";
    if (action === "start") method = "button_start";
    else if (action === "done") method = "button_finish";
    else return NextResponse.json({ error: "Aksi tidak valid" }, { status: 400 });

    await executeOdoo("mrp.workorder", method, [[woId], {}]);

    return NextResponse.json({
      success: true,
      message: `Tugas berhasil di-${action === "start" ? "mulai" : "selesaikan"}!`,
    });
  } catch (error) {
    console.error("API Error Work Order Action:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
