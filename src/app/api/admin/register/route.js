import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Mapping Jabatan ke XML ID Group Odoo
 */
const ROLE_GROUPS = {
  "Super Admin": ["base.group_erp_manager", "base.group_system"],
  "Sales Representative": ["sales_team.group_sale_manager"],
  "Inventory Manager": ["stock.group_stock_manager"],
  "Production Head": ["mrp.group_mrp_manager"],
  "Staff Admin": ["base.group_user"],
};

export async function POST(request) {
  const session = await getSession(request);
  if (session?.kind !== "staff" || session.role !== "Super Admin") {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { adminName, email, role, password } = body;

    // 1. Validasi Sederhana
    if (!adminName || !email || !role || !password) {
      return NextResponse.json(
        { error: "Semua data wajib diisi!" },
        { status: 400 }
      );
    }

    // 2. Cek apakah user sudah ada di Odoo (berdasarkan login/email)
    // Pengetesan: Gunakan domain kosong untuk memastikan method search_read bekerja
    // 2. Cek apakah user sudah ada di Odoo (berdasarkan login/email)
    const existingUsers = await executeOdoo("res.users", "search", [
      [
        [
          ["login", "=", email],
        ],
      ],
    ]);

    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar sebagai pengguna Odoo." },
        { status: 400 }
      );
    }

    // 3. Cari ID Group berdasarkan XML ID
    const xmlIds = ROLE_GROUPS[role] || ROLE_GROUPS["Staff Admin"];
    const groupIds = [];

    for (const xmlId of xmlIds) {
      const [module, name] = xmlId.split(".");
      const data = await executeOdoo("ir.model.data", "search_read", [
        [
          [
            ["module", "=", module],
            ["name", "=", name],
          ],
        ],
        { fields: ["res_id"] },
      ]);
      if (data.length > 0) {
        groupIds.push(data[0].res_id);
      }
    }

    // Selalu tambahkan "Internal User" (base.group_user) jika belum ada
    const internalUserGroup = await executeOdoo("ir.model.data", "search_read", [
      [
        [
          ["module", "=", "base"],
          ["name", "=", "group_user"],
        ],
      ],
      { fields: ["res_id"] },
    ]);
    if (
      internalUserGroup.length > 0 &&
      !groupIds.includes(internalUserGroup[0].res_id)
    ) {
      groupIds.push(internalUserGroup[0].res_id);
    }

    // 4. Buat User Baru di Odoo
    // groups_id adalah many2many, format: [(4, id), (4, id)]
    const groupsCommand = groupIds.map((id) => [4, id]);

    const newUserId = await executeOdoo("res.users", "create", [
      [
        {
          name: adminName,
          login: email,
          email: email,
          password: password,
          groups_id: groupsCommand,
          notification_type: "email", // Menggunakan email untuk notifikasi
        },
      ],
    ]);

    return NextResponse.json({
      success: true,
      message: "Admin berhasil didaftarkan ke Odoo sebagai Internal User.",
      userId: newUserId,
    });
  } catch (error) {
    console.error("Register Error Odoo:", error);
    return NextResponse.json(
      { error: "Gagal mendaftarkan user ke Odoo." },
      { status: 500 }
    );
  }
}
