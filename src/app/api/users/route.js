import { executeOdoo } from "@/lib/odoo";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const users = await executeOdoo("res.users", "search_read", [
      [[]],
      {
        fields: ["id", "name", "login", "state", "share"],
      },
    ]);

    return NextResponse.json(users);
  } catch (error) {
    console.error("Gagal mengambil data users dari Odoo:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
