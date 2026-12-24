import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const orders = await executeOdoo("purchase.order", "search_read", [
      [
        // Filter: Semua PO (Draft, Sent, Purchase, Done, Cancel)
        [], 
      ],
      {
        fields: [
          "name",
          "partner_id",
          "date_order",
          "date_planned",
          "amount_total",
          "state",
        ],
        order: "id desc",
      },
    ]);

    return NextResponse.json(orders);
  } catch (error) {
    console.error("API Error Purchase Orders:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // 1. Validasi input dasar
    if (!body.partner_id || !body.lines || body.lines.length === 0) {
      return NextResponse.json(
        { error: "Vendor dan Produk harus diisi!" },
        { status: 400 },
      );
    }

    // 2. Merakit "Sandi (0,0)" untuk setiap baris produk
    const orderLines = body.lines.map((item) => {
      return [
        0, // Perintah: Buat data baru
        0, // Parameter kosong (wajib 0)
        {
          product_id: parseInt(item.product_id),
          product_qty: parseFloat(item.qty),
          // Price unit will be taken from product master if not provided
        },
      ];
    });

    // 3. Eksekusi Create ke Odoo
    const newOrderId = await executeOdoo("purchase.order", "create", [
      [
        {
          partner_id: parseInt(body.partner_id),
          order_line: orderLines,
        },
      ],
    ]);

    // 4. === OTOMATIS KONFIRMASI (AUTO-CONFIRM) ===
    // Mengubah RFQ menjadi Purchase Order (PO) secara otomatis
    let warningMessage = "";
    try {
      await executeOdoo("purchase.order", "button_confirm", [
        [newOrderId],
      ]);
    } catch (confirmError) {
      console.warn("Gagal melakukan auto-confirm PO:", confirmError.message);
      warningMessage = ` Purchase Order berhasil dibuat (RFQ), namun gagal dikonfirmasi otomatis: ${confirmError.message.split('\n')[0]}`;
    }

    return NextResponse.json({
      success: true,
      message: warningMessage ? warningMessage : "Purchase Order berhasil dibuat dan otomatis terkonfirmasi!",
      order_id: newOrderId,
    });
  } catch (error) {
    console.error("API Error Create PO:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
