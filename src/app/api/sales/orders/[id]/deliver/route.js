import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const soId = parseInt(rawId);

    if (isNaN(soId)) {
      return NextResponse.json({ error: "ID Sales Order tidak valid" }, { status: 400 });
    }

    // 1. Cari Picking (Pengiriman) yang terkait dengan SO ini
    const pickings = await executeOdoo("stock.picking", "search_read", [
      [
        [
          ["sale_id", "=", soId],
          ["state", "in", ["assigned", "confirmed"]],
          ["picking_type_code", "=", "outgoing"]
        ]
      ],
      { fields: ["id", "name", "state", "move_ids_without_package"] }
    ]);

    if (!pickings || pickings.length === 0) {
      return NextResponse.json({ error: "Tidak ada pengiriman (Delivery) yang siap untuk divalidasi." }, { status: 400 });
    }

    const pickingId = pickings[0].id;

    // 2. Set Quantity Done (Odoo 18 menggunakan field 'quantity' pada move atau action_set_quantities)
    // Cara termudah di Odoo: panggil action_set_quantities pada picking
    try {
        await executeOdoo("stock.picking", "action_set_quantities", [[pickingId]]);
    } catch (e) {
        console.warn("Gagal action_set_quantities, mencoba manual...", e);
    }

    // 3. Validasi Picking
    // Gunakan context skip_backorder untuk langsung memproses semuanya
    const result = await executeOdoo("stock.picking", "button_validate", [
      [pickingId],
      { context: { skip_backorder: true } }
    ]);

    return NextResponse.json({
      success: true,
      message: "Barang berhasil dikirim dan divalidasi (Outbound Done)!",
      result: result
    });
  } catch (error) {
    console.error("API Error Sales Delivery:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
