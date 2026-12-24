import Odoo from "odoo-xmlrpc";
import { NextResponse } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/session";

const loginResponse = async (data) => {
  const response = NextResponse.json({ success: true, ...data, role: "Customer" });
  response.cookies.set(
    SESSION_COOKIE,
    await createSessionToken({
      kind: "customer",
      uid: data.uid,
      partnerId: data.partnerId,
    }),
    sessionCookieOptions,
  );
  return response;
};

export async function POST(request) {
  try {
    if (isRateLimited(request, "customer-login", 10)) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan. Coba lagi dalam 10 menit." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { email, password } = body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email ||
      !password
    ) {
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

    return await new Promise((resolve, reject) => {
      // Coba koneksi untuk verifikasi kredensial
      odoo.connect(function (err, uid) {
        if (err || !uid) {
          console.error("Customer Login failed:", err);
          return resolve(
            NextResponse.json(
              { error: "Email atau password salah" },
              { status: 401 }
            )
          );
        }

        // Jika berhasil connect, ambil data user dan partner
        odoo.execute_kw(
          "res.users",
          "read",
          [[uid], { fields: ["name", "partner_id", "login"] }],
          function (err2, value) {
            if (err2 || !value || value.length === 0) {
              console.error("DEBUG ERROR READ USERS:", err2);
              return resolve(NextResponse.json({ error: "Gagal mengambil data user" }, { status: 500 }));
            }

            const userName = value[0].name;
            const userEmail = value[0].login;
            const partnerId = value[0].partner_id ? value[0].partner_id[0] : null;

            if (partnerId) {
              // Ambil detail tambahan dari res.partner
              odoo.execute_kw(
                "res.partner",
                "read",
                [[partnerId], { fields: ["phone", "parent_id"] }],
                function (err3, pValue) {
                  let userPhone = "";
                  let userCompany = "";

                  if (!err3 && pValue && pValue.length > 0) {
                    userPhone = pValue[0].phone || "";
                    userCompany = pValue[0].parent_id ? pValue[0].parent_id[1] : "";
                  }

                  return loginResponse({
                    uid,
                    userName,
                    userEmail,
                    userPhone,
                    userCompany,
                    partnerId,
                  }).then(resolve, reject);
                }
              );
            } else {
              return loginResponse({
                uid,
                userName,
                userEmail,
                partnerId: null,
              }).then(resolve, reject);
            }
          }
        );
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
