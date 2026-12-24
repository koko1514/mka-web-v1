export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

// POST /api/accounting/invoices/[id]/pay
// Mendaftarkan pembayaran penuh untuk invoice
export async function POST(request, { params }) {
  try {
    const { id: rawId } = await params;
    const id = parseInt(rawId);

    if (isNaN(id)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    // Ambil data invoice
    const invoices = await executeOdoo("account.move", "search_read", [
      [[["id", "=", id]]],
      { fields: ["state", "amount_residual", "partner_id", "currency_id"], limit: 1 },
    ]);

    if (!invoices || invoices.length === 0) {
      return NextResponse.json({ error: "Invoice tidak ditemukan" }, { status: 404 });
    }

    const invoice = invoices[0];

    if (invoice.state !== "posted") {
      return NextResponse.json(
        { error: "Invoice harus berstatus 'Posted' untuk bisa dibayar." },
        { status: 400 }
      );
    }

    if (invoice.amount_residual <= 0) {
      return NextResponse.json(
        { error: "Invoice ini sudah lunas." },
        { status: 400 }
      );
    }

    // Ambil jurnal pembayaran (Bank atau Cash)
    const journals = await executeOdoo("account.journal", "search_read", [
      [[["type", "in", ["bank", "cash"]]]],
      { fields: ["id", "name", "type"], limit: 1 },
    ]);

    if (!journals || journals.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada jurnal pembayaran yang ditemukan." },
        { status: 400 }
      );
    }

    // Gunakan wizard account.payment.register untuk membuat, post, dan merekonsiliasi sekaligus
    // Wizard ini adalah cara standar Odoo dan biasanya tidak mengembalikan None.
    const wizardId = await executeOdoo("account.payment.register", "create", [
      [
        {
          journal_id: journals[0].id,
          payment_date: new Date().toISOString().split("T")[0],
          amount: invoice.amount_residual,
          communication: `Pembayaran untuk Invoice #${id}`,
        },
      ],
      {
        context: {
          active_model: "account.move",
          active_ids: [id],
        },
      },
    ]);

    if (!wizardId) {
      throw new Error("Gagal membuat payment wizard");
    }

    // Eksekusi wizard untuk melakukan pembayaran
    await executeOdoo("account.payment.register", "action_create_payments", [
      [wizardId],
      {
        context: {
          active_model: "account.move",
          active_ids: [id],
        },
      },
    ]);

    return NextResponse.json({
      success: true,
      message: "Pembayaran berhasil didaftarkan dan invoice telah ditandai Lunas.",
    });
  } catch (error) {
    console.error("API Error Pay Invoice:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
