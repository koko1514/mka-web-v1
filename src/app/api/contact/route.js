import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";
import { addNotification } from "@/lib/notifications";
import { isRateLimited } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    if (isRateLimited(request, "contact", 5)) {
      return NextResponse.json(
        { error: "Terlalu banyak pesan. Coba lagi dalam 10 menit." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const text = (value) => String(value ?? "").trim().slice(0, 5000);
    const name = text(body.name);
    const email = text(body.email);
    const subject = text(body.subject);
    const message = text(body.message);
    const question = text(body.question);

    if (!name || !email) {
      return NextResponse.json(
        { error: "Nama dan email wajib diisi" },
        { status: 400 }
      );
    }

    addNotification({ name, email, subject, message: message || question });

    // Coba rekam di Odoo CRM Lead agar tersimpan di database ERP resmi
    try {
      console.log("Mencoba membuat crm.lead di Odoo...");
      const leadId = await executeOdoo("crm.lead", "create", [
        {
          name: subject || `Form Kontak: ${name}`,
          contact_name: name,
          email_from: email,
          description: message || question || "Tidak ada pesan.",
        },
      ]);
      console.log("Berhasil menyimpan Lead ke Odoo dengan ID:", leadId);
    } catch (odooError) {
      console.warn(
        "Gagal menyimpan ke Odoo (Mungkin modul CRM/crm.lead tidak terpasang):",
        odooError.message
      );
      // Tetap lanjutkan agar form sukses dikirim di mata user
    }

    return NextResponse.json({
      success: true,
      message: "Form submission successful",
    });
  } catch (error) {
    console.error("Gagal memproses form kontak:", error);
    return NextResponse.json(
      { error: "Gagal memproses pesan" },
      { status: 500 }
    );
  }
}
