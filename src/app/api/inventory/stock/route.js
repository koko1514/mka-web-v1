export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const valuation = await executeOdoo("product.product", "search_read", [
      [
        [
          ["is_storable", "=", true],
          ["qty_available", ">", 0], // Hanya produk yang ada stoknya
        ],
      ],
      {
        fields: [
          "name",
          "default_code",
          "qty_available",
          "standard_price",
          "uom_id",
          "categ_id",
        ],
        limit: 100,
      },
    ]);

    // Categorize products
    const categorized = valuation.map(item => {
      const categoryName = Array.isArray(item.categ_id) ? item.categ_id[1] : "";
      
      // Logic: Jika kategori mengandung kata 'Finished' atau 'All / Saleable' kita anggap Finished Good
      // Sisanya (seperti 'All / Raw Materials', 'All / Expenses') kita anggap Raw Material
      let type = "raw";
      if (categoryName.toLowerCase().includes("finish") || 
          categoryName.toLowerCase().includes("saleable") ||
          categoryName.toLowerCase().includes("produk mka")) {
        type = "finished";
      }

      return {
        ...item,
        category_name: categoryName,
        stock_type: type
      };
    });

    return NextResponse.json(categorized);
  } catch (error) {
    console.error("API Error Valuation:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
