import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const partnerId = searchParams.get("partner_id");

    if (!partnerId) {
      return NextResponse.json(
        { error: "Parameter partner_id dibutuhkan" },
        { status: 400 }
      );
    }

    const pid = parseInt(partnerId);

    // 1. Fetch Quotations & Sales Orders (Urutan terbaru di atas)
    const allSales = await executeOdoo("sale.order", "search_read", [
      [[["partner_id", "=", pid]]],
      {
        fields: ["id", "name", "date_order", "amount_total", "state", "delivery_status"],
        order: "date_order desc",
      },
    ]);

    const quotations = [];
    const salesOrders = [];
    const soNames = [];

    allSales.forEach((order) => {
      const mappedOrder = {
        id: order.name,
        db_id: order.id,
        date: order.date_order ? order.date_order.split(" ")[0] : "-",
        vehicle: "Produk MKA",
        total: order.amount_total || 0,
        state_raw: order.state,
      };

      if (order.state === "sent") {
        mappedOrder.status = "Menunggu Konfirmasi";
        quotations.push(mappedOrder);
      } else if (["sale", "done"].includes(order.state)) {
        // Logika Status: Jika sudah terkirim penuh (full) atau state done, anggap Completed
        mappedOrder.status = (order.delivery_status === "full" || order.state === "done") ? "Completed" : "In Progress";
        salesOrders.push(mappedOrder);
        soNames.push(order.name);
      }
    });

    // 2. Fetch Progress (Manufacturing Orders) based on SO Names
    let progress = [];
    if (soNames.length > 0) {
      const moRecords = await executeOdoo("mrp.production", "search_read", [
        [[["origin", "in", soNames]]],
        {
          fields: ["id", "name", "state", "origin", "product_id", "workorder_ids"],
          order: "id desc",
        },
      ]);

      const stateToLabel = {
        draft: "Draft",
        confirmed: "Menunggu Komponen",
        progress: "Proses Produksi Karoseri",
        to_close: "Selesai (To Close)",
        done: "Selesai & Terkirim",
        cancel: "Dibatalkan",
      };

      // Kita fetch detail workorders untuk kalkulasi persen yang akurat
      progress = await Promise.all(moRecords.map(async (mo) => {
        let percentage = 0;
        let stage = stateToLabel[mo.state] || mo.state;

        if (mo.state === 'done') {
          percentage = 100;
        } else if (mo.workorder_ids && mo.workorder_ids.length > 0) {
          try {
            const wos = await executeOdoo("mrp.workorder", "read", [
              [mo.workorder_ids],
              { fields: ["state"] }
            ]);
            const doneWos = wos.filter(w => w.state === 'done').length;
            percentage = Math.round((doneWos / wos.length) * 100);
            
            // Jika ada yang sedang jalan, stage disesuaikan
            if (wos.some(w => w.state === 'progress')) {
                stage = "Sedang Dikerjakan";
            }
          } catch (e) {
            console.error("Gagal hitung persen WO:", e);
          }
        } else {
            // Fallback jika tidak ada WO
            const stateToPercent = { draft: 10, confirmed: 30, progress: 60, to_close: 90 };
            percentage = stateToPercent[mo.state] || 0;
        }

        return {
          soId: mo.origin,
          moId: mo.name,
          vehicle: mo.product_id ? mo.product_id[1] : "Produk Manufaktur",
          stage: stage,
          percentage: percentage,
          updateDate: "-",
        };
      }));

      // Urutkan progress berdasarkan urutan SO asli (terbaru di atas)
      progress.sort((a, b) => {
          const indexA = soNames.indexOf(a.soId);
          const indexB = soNames.indexOf(b.soId);
          return indexA - indexB;
      });
    }

    // 3. Fetch Invoices
    const invoiceRecords = await executeOdoo("account.move", "search_read", [
      [
        [
          ["partner_id", "=", pid],
          ["move_type", "=", "out_invoice"],
          ["state", "=", "posted"],
        ],
      ],
      {
        fields: [
          "name",
          "invoice_date",
          "invoice_date_due",
          "amount_total",
          "payment_state",
          "state",
          "invoice_origin",
        ],
        order: "invoice_date desc",
      },
    ]);

    const invoices = invoiceRecords.map((inv) => ({
      id: inv.name || "Draft Invoice",
      db_id: inv.id,
      soId: inv.invoice_origin || "-",
      date: inv.invoice_date || "-",
      dueDate: inv.invoice_date_due || "-",
      total: inv.amount_total || 0,
      status: inv.payment_state === "paid" ? "Paid" : "Unpaid",
    }));

    return NextResponse.json({
      quotations,
      salesOrders,
      progress,
      invoices,
    });
  } catch (error) {
    console.error("API Error Customer Profile:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
