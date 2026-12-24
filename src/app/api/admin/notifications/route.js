import { NextResponse } from "next/server";
import { takeNotifications } from "@/lib/notifications";

export const dynamic = "force-dynamic";

// Ambil semua notifikasi lalu kosongkan daftar. Isinya ditambahkan oleh /api/contact.
export async function GET() {
  return NextResponse.json({ notifications: takeNotifications() });
}
