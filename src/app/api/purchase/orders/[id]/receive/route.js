import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const orderId = parseInt(rawId);

    if (isNaN(orderId)) {
      return NextResponse.json({ error: "ID PO tidak valid" }, { status: 400 });
    }

    // 1. Cari stock.picking (Penerimaan/Receipt) yang terkait dengan PO ini
    const pickings = await executeOdoo("stock.picking", "search_read", [
      [[["purchase_id", "=", orderId], ["state", "not in", ["done", "cancel"]]]],
      { fields: ["id", "move_ids_without_package"] }
    ]);

    if (!pickings || pickings.length === 0) {
      return NextResponse.json({ error: "Tidak ada penerimaan barang yang perlu diproses untuk PO ini." }, { status: 400 });
    }

    const pickingId = pickings[0].id;
    const moveIds = pickings[0].move_ids_without_package;

    // 2. Set Quantity Done untuk setiap baris barang
    // Di Odoo 18, kita bisa langsung mengeset 'quantity' pada stock.move
    for (const moveId of moveIds) {
        const moveData = await executeOdoo("stock.move", "search_read", [
            [[["id", "=", moveId]]],
            { fields: ["product_uom_qty"] }
        ]);
        
        if (moveData && moveData.length > 0) {
            await executeOdoo("stock.move", "write", [
                [[moveId], { quantity: moveData[0].product_uom_qty }]
            ]);
        }
    }

    // 3. Validasi Penerimaan (Button Validate)
    await executeOdoo("stock.picking", "button_validate", [[pickingId]]);

    return NextResponse.json({
      success: true,
      message: "Barang berhasil diterima dan divalidasi ke gudang!",
    });
  } catch (error) {
    console.error("API Error Receive Products:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
