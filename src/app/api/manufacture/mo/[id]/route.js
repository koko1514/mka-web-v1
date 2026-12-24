export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);
    console.log("Fetching MO with ID:", id);

    if (isNaN(id)) {
      console.error("Invalid ID received:", rawId);
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // 1. Ambil data Manufacturing Order
    const orders = await executeOdoo("mrp.production", "read", [
      [[id]], // Argumen pertama (args): List of IDs
      {       // Argumen kedua (kwargs): Fields
        fields: [
          "name",
          "product_id",
          "product_qty",
          "product_uom_id",
          "date_start",
          "date_finished",
          "user_id",
          "state",
          "origin",
          "move_raw_ids",
        ],
      },
    ]);

    console.log("Odoo response for MO:", orders);

    if (!orders || orders.length === 0) {
      console.warn("No MO found for ID:", id);
      return NextResponse.json(
        { error: "Manufacturing Order tidak ditemukan" },
        { status: 404 }
      );
    }

    const order = orders[0];

    // 2. Jika ada Raw Material Moves, ambil detailnya
    if (order.move_raw_ids && order.move_raw_ids.length > 0) {
      const moves = await executeOdoo("stock.move", "read", [
        [order.move_raw_ids], // List of IDs (wrapped for positional args)
        {
          fields: [
            "product_id",
            "product_uom_qty",
            "quantity",
            "product_uom",
            "state",
          ],
        },
      ]);
      order.move_raw_details = moves;
    } else {
      order.move_raw_details = [];
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error("API Error MO Detail:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
