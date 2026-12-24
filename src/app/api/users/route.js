import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo";
import { getSession } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const session = await getSession(request);
  if (session?.kind !== "staff" || session.role !== "Super Admin") {
    return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
  }

  try {
    const users = await executeOdoo("res.users", "search_read", [
      [[]],
      {
        fields: ["id", "name", "login", "state", "share"],
      },
    ]);

    // Nama login Odoo tidak ditampilkan ke pengunjung demo.
    return NextResponse.json(
      isDemoMode ? users.map((user) => ({ ...user, login: "Disembunyikan" })) : users
    );
  } catch (error) {
    console.error("Gagal mengambil data users dari Odoo:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
