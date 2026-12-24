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

    // 1. Ambil info MO
    const orderData = await executeOdoo("mrp.production", "read", [
      [[id], ["product_qty", "state"]],
      {}
    ]);

    if (!orderData || orderData.length === 0) {
      throw new Error("MO tidak ditemukan");
    }

    const productQty = orderData[0].product_qty;
    const currentState = orderData[0].state;

    // 2. Pastikan bahan baku teralokasi (Hanya jika belum To Close/Done)
    if (currentState !== "done" && currentState !== "to_close") {
      await executeOdoo("mrp.production", "action_assign", [[[id]]]);
    }

    // 3. Set qty_producing ke jumlah penuh (Hanya jika belum To Close/Done)
    if (currentState !== "done" && currentState !== "to_close") {
      await executeOdoo("mrp.production", "write", [
        [[id], { qty_producing: productQty }],
      ]);
    }

    // 4. Panggil button_mark_done dengan context untuk skip wizards
    const produceContext = {
      skip_backorder: true,
      skip_consumption: true,
    };

    let result = await executeOdoo("mrp.production", "button_mark_done", [
      [[id]],
      { context: produceContext }
    ]);

    console.log("Odoo result model:", result?.res_model);

    // 5. Handle Wizards jika tetap muncul (Fallback)
    if (result && typeof result === "object" && result.res_model) {
      const resModel = result.res_model;
      const wizardIds = await executeOdoo(resModel, "search", [[[["mrp_production_ids", "in", [id]]]]]);
      
      if (wizardIds?.length > 0) {
        if (resModel === "mrp.production.backorder") {
          await executeOdoo(resModel, "action_close_mo", [[wizardIds]]);
        } else if (resModel === "mrp.consumption.warning") {
          await executeOdoo(resModel, "action_confirm", [[wizardIds]]);
        }
      }
    }

    // 6. Verifikasi & Force Done jika masih to_close
    const finalData = await executeOdoo("mrp.production", "read", [[[id], ["state"]], {}]);
    let finalState = finalData?.[0]?.state;

    if (finalState === "to_close") {
      console.log("Force closing to_close state...");
      await executeOdoo("mrp.production", "button_mark_done", [[[id]], { context: produceContext }]);
      
      // Ambil state lagi setelah force close
      const lastCheck = await executeOdoo("mrp.production", "read", [[[id], ["state"]], {}]);
      finalState = lastCheck?.[0]?.state;
    }

    return NextResponse.json({
      success: true,
      message: "Produksi berhasil diselesaikan (Done).",
      finalState: finalState,
    });
  } catch (error) {
    console.error("API Error MO Produce All:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
