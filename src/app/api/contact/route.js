import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, question } = body;

    console.log("Menerima form kontak:", { name, email, subject, message, question });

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
