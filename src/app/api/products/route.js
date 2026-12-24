export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    // Ambil produk dari Odoo (product.template biasanya digunakan untuk katalog website)
    const products = await executeOdoo("product.template", "search_read", [
      [
        [
          ["sale_ok", "=", true], // Hanya produk yang bisa dijual
          ["type", "!=", "service"], // Jangan ambil tipe jasa/service
        ],
      ],
      {
        fields: ["id", "name", "image_512", "list_price"],
        limit: 8,
        order: "id desc",
      },
    ]);

    return NextResponse.json(products);
  } catch (error) {
    console.error("API Error Fetch Products:", error);
    return NextResponse.json({ error: "Gagal memuat produk" }, { status: 500 });
  }
}
