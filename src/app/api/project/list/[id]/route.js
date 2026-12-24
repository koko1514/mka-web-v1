import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const moId = parseInt(rawId);

    if (isNaN(moId)) {
      return NextResponse.json({ error: "ID MO tidak valid" }, { status: 400 });
    }

    // 1. Ambil Data Manufacturing Order (MO)
    const moData = await executeOdoo("mrp.production", "read", [
      [[moId]],
      {
        fields: [
          "name",
          "product_id",
          "product_qty",
          "product_uom_id",
          "date_start",
          "state",
          "origin",
          "workorder_ids",
        ],
      },
    ]);

    if (!moData || moData.length === 0) {
      return NextResponse.json({ error: "MO tidak ditemukan" }, { status: 404 });
    }

    const mo = moData[0];

    // 2. Ambil Nama Customer dari SO (Origin)
    let customerName = "Umum / Stock";
    if (mo.origin && mo.origin.startsWith("S")) {
      const soData = await executeOdoo("sale.order", "search_read", [
        [[["name", "=", mo.origin]]],
        { fields: ["partner_id"] },
      ]);
      if (soData && soData.length > 0) {
        customerName = Array.isArray(soData[0].partner_id) 
          ? soData[0].partner_id[1] 
          : soData[0].partner_id;
      }
    }

    // 3. Ambil Work Orders (Tugas Proyek)
    let workOrders = [];
    if (mo.workorder_ids && mo.workorder_ids.length > 0) {
      workOrders = await executeOdoo("mrp.workorder", "read", [
        [mo.workorder_ids],
        {
          fields: [
            "name",
            "workcenter_id",
            "duration_expected",
            "duration",
            "state",
            "date_start",
            "date_finished",
          ],
        },
      ]);
    }

    const productName = Array.isArray(mo.product_id) ? mo.product_id[1] : "Produk";

    return NextResponse.json({
      id: mo.id,
      name: `Pembuatan ${productName} - ${customerName}`,
      mo_name: mo.name,
      product_name: productName,
      customer_name: customerName,
      state: mo.state,
      work_orders: workOrders,
    });
  } catch (error) {
    console.error("API Error Project Detail:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
