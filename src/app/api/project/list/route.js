export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // 1. Ambil Manufacturing Orders (MO) dari Odoo
    const moList = await executeOdoo("mrp.production", "search_read", [
      [
        [], // Ambil semua MO
      ],
      {
        fields: ["id", "name", "product_id", "date_start", "user_id", "origin"],
        limit: 50,
        order: "id desc",
      },
    ]);

    // 2. Transformasi MO menjadi Format "Project"
    const projects = await Promise.all(
      moList.map(async (mo) => {
        let customerName = "Umum / Stock";
        
        // Coba cari customer dari Origin (Sales Order)
        if (mo.origin && mo.origin.startsWith("S")) {
          try {
            const soData = await executeOdoo("sale.order", "search_read", [
              [[["name", "=", mo.origin]]],
              { fields: ["partner_id"] },
            ]);
            if (soData && soData.length > 0) {
              customerName = Array.isArray(soData[0].partner_id) 
                ? soData[0].partner_id[1] 
                : soData[0].partner_id;
            }
          } catch (e) {
            console.error("Gagal ambil data SO untuk customer:", e);
          }
        }

        const productName = Array.isArray(mo.product_id) ? mo.product_id[1] : "Produk";

        return {
          id: mo.id,
          // Penamaan sesuai permintaan user: Project pembuatan {nama product} {nama customer}
          name: `Pembuatan ${productName} - ${customerName}`,
          partner_id: customerName,
          user_id: mo.user_id,
          date_start: mo.date_start,
          mo_name: mo.name, // Simpan referensi MO aslinya
        };
      })
    );

    return NextResponse.json(projects);
  } catch (error) {
    console.error("API Error Transform Projects:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
