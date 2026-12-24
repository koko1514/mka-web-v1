import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";
import { isRateLimited } from "@/lib/rate-limit";

export async function POST(request) {
  try {
    if (isRateLimited(request, "register", 5)) {
      return NextResponse.json(
        { error: "Terlalu banyak pendaftaran. Coba lagi dalam 10 menit." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { name, email, password } = body;

    if (
      [name, email, password].some(
        (value) => typeof value !== "string" || !value.trim() || value.length > 200
      )
    ) {
      return NextResponse.json(
        { error: "Nama, email, dan password wajib diisi" },
        { status: 400 }
      );
    }

    try {
      // 1. Cek apakah user sudah ada
      console.log("Checking if user exists:", email);
      const count = await executeOdoo("res.users", "search_count", [
        [
          [
            ["login", "=", email],
          ],
        ],
      ]);

      console.log("User count found:", count);
      if (count > 0) {
        return NextResponse.json(
          { error: "Email sudah terdaftar" },
          { status: 400 }
        );
      }

      // 2. Cari ID group Portal
      const groups = await executeOdoo("ir.model.data", "search_read", [
        [
          [
            ["module", "=", "base"],
            ["name", "=", "group_portal"],
          ],
        ],
        { fields: ["res_id"] },
      ]);

      if (!groups || groups.length === 0) {
        console.error("Portal group not found");
        return NextResponse.json(
          { error: "Konfigurasi Odoo (Portal Group) tidak ditemukan" },
          { status: 500 }
        );
      }

      const portalGroupId = groups[0].res_id;
      console.log("Portal Group ID:", portalGroupId);

      // 3. Buat User baru
      const newUserId = await executeOdoo("res.users", "create", [
        [
          {
            name: name,
            login: email,
            password: password,
            groups_id: [[6, 0, [portalGroupId]]],
          },
        ],
      ]);

      console.log("Created user ID:", newUserId);

      return NextResponse.json({
        success: true,
        message: "Registrasi berhasil",
        userId: newUserId,
      });

    } catch (odooError) {
      console.error("Odoo error details:", odooError);
      return NextResponse.json(
        { error: "Gagal memproses pendaftaran" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Register API Error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
