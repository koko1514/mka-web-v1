import Odoo from "odoo-xmlrpc";
import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";
import { isRateLimited } from "@/lib/rate-limit";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/session";

const authenticate = (username, password) =>
  new Promise((resolve) => {
    const odoo = new Odoo({
      url: process.env.ODOO_URL,
      port: parseInt(process.env.ODOO_PORT || "8069"),
      db: process.env.ODOO_DB,
      username,
      password,
    });
    odoo.connect((err, uid) => resolve(err || !uid ? null : uid));
  });

// Prioritas role berdasarkan XML ID group Odoo
const getRole = (xmlIds) => {
  if (xmlIds.includes("base.group_erp_manager")) return "Super Admin";
  if (xmlIds.includes("mrp.group_mrp_manager")) return "Production Head";
  if (xmlIds.includes("stock.group_stock_manager")) return "Inventory Manager";
  if (xmlIds.includes("sales_team.group_sale_manager")) {
    return "Sales Representative";
  }
  return "Staff Admin";
};

export async function POST(request) {
  try {
    if (isRateLimited(request, "admin-login", 10)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." },
        { status: 429 },
      );
    }

    const { email, password } = await request.json();
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email ||
      !password
    ) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi" },
        { status: 400 },
      );
    }

    const uid = await authenticate(email, password);
    if (!uid) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 401 },
      );
    }

    const [user] = await executeOdoo("res.users", "search_read", [
      [[["id", "=", uid]]],
      { fields: ["name", "groups_id"] },
    ]);
    const groupData = await executeOdoo("ir.model.data", "search_read", [
      [
        [
          ["model", "=", "res.groups"],
          ["res_id", "in", user.groups_id],
        ],
      ],
      { fields: ["module", "name"] },
    ]);
    const xmlIds = groupData.map((d) => `${d.module}.${d.name}`);

    // Akun pelanggan (portal) juga bisa login ke Odoo, tetapi bukan staf.
    if (!xmlIds.includes("base.group_user")) {
      return NextResponse.json(
        { error: "Akun ini tidak memiliki akses admin" },
        { status: 403 },
      );
    }

    const role = getRole(xmlIds);
    const response = NextResponse.json({
      success: true,
      uid,
      adminName: user.name,
      role,
    });
    response.cookies.set(
      SESSION_COOKIE,
      await createSessionToken({ kind: "staff", uid, role }),
      sessionCookieOptions,
    );
    return response;
  } catch (error) {
    console.error("Auth API Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
