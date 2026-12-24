export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const orders = await executeOdoo("sale.order", "search_read", [
      [
        // 1. Kurung siku Argumen
        [
          // 2. Kurung siku Domain
          ["state", "in", ["sale", "done", "cancel"]], // Munculkan SO, Done, dan Cancel (Draft/Quotation punya menu sendiri)
        ],
      ],
      {
        fields: ["name", "partner_id", "date_order", "amount_total", "state"],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(orders);
  } catch (error) {
    console.error("API Error Sales Orders:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    // 1. Validasi input dasar
    if (!body.partner_id || !body.lines || body.lines.length === 0) {
      return NextResponse.json(
        { error: "Pelanggan dan Produk harus diisi!" },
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
          product_uom_qty: parseFloat(item.qty),
          // Jika tidak mengirim price_unit, Odoo otomatis mengambil harga dari master produk!
        },
      ];
    });

    // 3. Eksekusi Create ke Odoo
    const newOrderId = await executeOdoo("sale.order", "create", [
      [
        {
          partner_id: parseInt(body.partner_id),
          order_line: orderLines,
        },
      ],
    ]);

    // 4. === BARU: OTOMATIS KONFIRMASI (AUTO-CONFIRM) ===
    // Ini sama dengan mengklik tombol "Confirm" di layar Odoo
    let warningMessage = "";
    try {
      await executeOdoo("sale.order", "action_confirm", [
        [newOrderId], // Masukkan ID pesanan yang baru saja terbuat
      ]);
    } catch (confirmError) {
      console.warn("Gagal melakukan auto-confirm:", confirmError.message);
      warningMessage = ` Pesanan berhasil dibuat sebagai Quotation (Draft), namun gagal terkonfirmasi otomatis karena konfigurasi produk di Odoo: ${confirmError.message.split('\n')[0]}`;
    }

    // Odoo mengembalikan ID dari Sales Order yang baru saja tercipta
    return NextResponse.json({
      success: true,
      message: warningMessage ? warningMessage : "Pesanan berhasil dibuat dan otomatis terkonfirmasi!",
      order_id: newOrderId,
    });
  } catch (error) {
    console.error("API Error Create SO:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
