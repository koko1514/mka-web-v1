import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Ambil Total Revenue (Penjualan yang sudah dikonfirmasi)
    const salesGroup = await executeOdoo("sale.order", "read_group", [
      [
        [["state", "in", ["sale", "done"]]],
        ["amount_total"],
        [],
      ],
      {},
    ]);
    
    const total_revenue = salesGroup[0]?.amount_total || 0;

    // 2. Ambil Total Orders (Semua pesanan)
    const total_orders = await executeOdoo("sale.order", "search_count", [
      [
        [["state", "!=", "cancel"]],
      ],
      {},
    ]);

    // 3. Ambil WIP Count (Produksi yang sedang berjalan)
    const wip_count = await executeOdoo("mrp.production", "search_count", [
      [
        [["state", "in", ["confirmed", "progress"]]],
      ],
      {},
    ]);

    return NextResponse.json({
      total_revenue,
      total_orders,
      wip_count,
    });
  } catch (error) {
    console.error("Sales Stats API Error:", error);
    return NextResponse.json(
      { total_revenue: 0, total_orders: 0, wip_count: 0 },
      { status: 500 }
    );
  }
}
