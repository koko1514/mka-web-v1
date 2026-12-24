import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo";
import { executeOdoo } from "@/lib/odoo";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/session";

const withSession = async (data, session) => {
  const response = NextResponse.json(data);
  response.cookies.set(
    SESSION_COOKIE,
    await createSessionToken({ ...session, uid: 0, demo: true }),
    sessionCookieOptions,
  );
  return response;
};

// Masuk tanpa kata sandi. Hanya ada di mode demo, yang tidak bisa menulis ke Odoo.
export async function POST(request) {
  if (!isDemoMode) {
    return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  }

  try {
    const { as } = await request.json().catch(() => ({}));

    if (as === "admin") {
      return withSession(
        { name: "Admin Demo", role: "Super Admin" },
        { kind: "staff", role: "Super Admin" },
      );
    }

    if (as === "customer") {
      // Pakai pelanggan dengan pesanan terbaru supaya profilnya berisi data.
      const [order] = await executeOdoo("sale.order", "search_read", [
        [[["state", "in", ["sale", "done"]]]],
        { fields: ["partner_id"], limit: 1, order: "id desc" },
      ]);
      if (!order) {
        return NextResponse.json(
          { error: "Belum ada data pelanggan untuk demo" },
          { status: 404 },
        );
      }
      const [partnerId, name] = order.partner_id;
      return withSession(
        { name, role: "Customer" },
        { kind: "customer", partnerId },
      );
    }

    return NextResponse.json({ error: "Pilihan tidak valid" }, { status: 400 });
  } catch (error) {
    console.error("Demo Login Error:", error);
    return NextResponse.json(
      { error: "Demo sedang tidak bisa dibuka" },
      { status: 500 },
    );
  }
}
