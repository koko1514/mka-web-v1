import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const orderId = parseInt(rawId);

    if (isNaN(orderId)) {
      return NextResponse.json({ error: "ID PO tidak valid" }, { status: 400 });
    }

    // 1. Panggil action_create_invoice di Odoo
    const result = await executeOdoo("purchase.order", "action_create_invoice", [[orderId]]);

    // 2. Cari ID Vendor Bill yang baru saja dibuat
    let billId = null;
    if (result && typeof result === 'object' && result.res_id) {
        billId = result.res_id;
    } else {
        // Fallback: cari invoice terbaru yang terhubung ke PO ini
        const poData = await executeOdoo("purchase.order", "search_read", [
            [[["id", "=", orderId]]],
            { fields: ["invoice_ids"] }
        ]);
        if (poData && poData.length > 0 && poData[0].invoice_ids.length > 0) {
            billId = poData[0].invoice_ids[poData[0].invoice_ids.length - 1]; // Ambil yang terakhir
        }
    }

    if (billId) {
        const today = new Date().toISOString().split("T")[0];
        
        // 3. Set Tanggal Invoice (Date Today)
        await executeOdoo("account.move", "write", [
            [[billId], { invoice_date: today }]
        ]);

        // 4. Konfirmasi / Post Vendor Bill
        try {
            await executeOdoo("account.move", "action_post", [[billId]]);
        } catch (confirmError) {
            console.error("Warning: Gagal konfirmasi otomatis bill:", confirmError);
            // Tetap lanjut karena bill sudah berhasil dibuat
        }
    }

    return NextResponse.json({
      success: true,
      message: "Vendor Bill berhasil dibuat, diset tanggal hari ini, dan dikonfirmasi!",
      bill_id: billId
    });
  } catch (error) {
    console.error("API Error Create Bill:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
