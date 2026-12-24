import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. AMBIL DATA TREND PENJUALAN (Untuk Bar & Area Chart)
    const salesTrend = await executeOdoo("sale.order", "read_group", [
      [
        [["state", "in", ["sale", "done"]]],
        ["amount_total", "date_order"],
        ["date_order:month"],
      ],
      {},
    ]);

    // Format datanya agar sesuai dengan library Recharts
    const formattedTrend = salesTrend.map((item) => {
      const monthRaw = item["date_order:month"];
      const monthName = monthRaw
        ? monthRaw.split(" ")[0].substring(0, 3).toUpperCase()
        : "UNK";

      return {
        name: monthName,
        actual: item.amount_total || 0,
        // Target dinamis: 20% lebih tinggi dari aktual untuk visualisasi
        target: (item.amount_total || 5000000) * 1.2,
      };
    });

    // 2. AMBIL DATA STATUS PRODUKSI (Untuk Donut Chart)
    const mrpStatus = await executeOdoo("mrp.production", "read_group", [
      [
        [["state", "!=", "cancel"]],
        ["state"],
        ["state"],
      ],
      {},
    ]);

    let doneCount = 0;
    let totalCount = 0;

    mrpStatus.forEach((status) => {
      const count = status.__count || status.state_count || 0;
      totalCount += count;
      if (status.state === "done") {
        doneCount += count;
      }
    });

    const formattedPie = [
      { name: "Selesai", value: doneCount },
      { name: "Sisa Produksi", value: Math.max(0, totalCount - doneCount) },
    ];

    // 3. AMBIL AKTIVITAS TERBARU (5 MO Terakhir)
    const recentMOs = await executeOdoo("mrp.production", "search_read", [
      [
        [["state", "!=", "cancel"]],
        ["name", "product_id", "state", "date_start"],
      ],
      {
        limit: 5,
        order: "date_start desc",
      },
    ]);

    const formattedActivities = recentMOs.map((mo) => ({
      name: mo.name,
      product: mo.product_id[1],
      state: mo.state,
      done: mo.state === "done",
    }));

    return NextResponse.json({
      success: true,
      trend: formattedTrend.length > 0 ? formattedTrend : [{ name: "NON", actual: 0, target: 1000000 }],
      pie: formattedPie,
      total_production: totalCount,
      recent_activities: formattedActivities,
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
