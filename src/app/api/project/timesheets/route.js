export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const timesheets = await executeOdoo(
      "account.analytic.line",
      "search_read",
      [
        [
          // 1. Kurung siku Argumen (args)
          [
            // 2. Kurung siku Domain (Daftar Filter)
            ["project_id", "!=", false], // 3. Kondisi filter
          ],
        ],
        {
          // date = Tanggal kerja, employee_id = Teknisi, project_id = Proyek bus, task_id = Tugas spesifik, name = Deskripsi kerja, unit_amount = Durasi (Jam)
          fields: [
            "date",
            "employee_id",
            "project_id",
            "task_id",
            "name",
            "unit_amount",
          ],
          limit: 50,
          order: "date desc, id desc", // Urutkan dari yang terbaru
        },
      ],
    );

    return NextResponse.json(timesheets);
  } catch (error) {
    console.error("API Error Timesheets:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
