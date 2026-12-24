import Odoo from "odoo-xmlrpc";
import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi" },
        { status: 400 }
      );
    }

    // Buat instance Odoo baru menggunakan kredensial dari request
    const odoo = new Odoo({
      url: process.env.ODOO_URL,
      port: parseInt(process.env.ODOO_PORT || "8069"),
      db: process.env.ODOO_DB,
      username: email,
      password: password,
    });

    return new Promise((resolve) => {
      // Coba koneksi untuk verifikasi kredensial
      odoo.connect(async function (err, uid) {
        if (err || !uid) {
          console.error("Login failed:", err);
          return resolve(
            NextResponse.json(
              { error: "Email atau password salah" },
              { status: 401 }
            )
          );
        }

        console.log(`>>> Login Berhasil! UID: ${uid} untuk email: ${email}`);

        try {
          // Gunakan executeOdoo (admin connection) untuk membaca data user & grup agar lebih stabil
          const users = await executeOdoo("res.users", "search_read", [
            [
              [
                ["id", "=", uid],
              ],
            ],
            { fields: ["name", "groups_id"] },
          ]);

          let adminName = "Admin";
          let role = "Staff Admin";

          if (users && users.length > 0) {
            const user = users[0];
            adminName = user.name;
            const groupIds = user.groups_id || [];

            // Cari XML ID untuk semua grup user tersebut
            const groupData = await executeOdoo("ir.model.data", "search_read", [
              [
                [
                  ["model", "=", "res.groups"],
                  ["res_id", "in", groupIds],
                ],
              ],
              { fields: ["module", "name"] },
            ]);

            if (groupData) {
              const xmlIds = groupData.map((d) => `${d.module}.${d.name}`);
              console.log(`>>> XML IDs for ${adminName}:`, xmlIds);

              // Prioritas Role berdasarkan XML ID
              if (xmlIds.includes("base.group_erp_manager")) {
                role = "Super Admin";
              } else if (xmlIds.includes("mrp.group_mrp_manager")) {
                role = "Production Head";
              } else if (xmlIds.includes("stock.group_stock_manager")) {
                role = "Inventory Manager";
              } else if (xmlIds.includes("sales_team.group_sale_manager")) {
                role = "Sales Representative";
              } else if (xmlIds.includes("base.group_user")) {
                role = "Staff Admin";
              }
            }
          }

          console.log(`>>> Final Role for ${adminName}: ${role}`);
          
          return resolve(
            NextResponse.json({
              success: true,
              uid: uid,
              adminName: adminName,
              role: role,
            })
          );
        } catch (error) {
          console.error("Error identifying role:", error);
          return resolve(
            NextResponse.json({
              success: true,
              uid: uid,
              adminName: "Admin (Err)",
              role: "Staff Admin",
            })
          );
        }
      });
    });
  } catch (error) {
    console.error("Auth API Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
