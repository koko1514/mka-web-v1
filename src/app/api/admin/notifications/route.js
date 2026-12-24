import { NextResponse } from "next/server";

// Simpan notifikasi di memory (hanya untuk sesi server ini)
let notifications = [];

export async function GET() {
  // Ambil semua notifikasi dan kosongkan list
  const currentNotifications = [...notifications];
  notifications = [];
  return NextResponse.json({ notifications: currentNotifications });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;

    const newNotification = {
      id: Date.now(),
      name,
      email,
      subject,
      message,
      timestamp: new Date().toISOString(),
    };

    notifications.push(newNotification);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Gagal menyimpan notifikasi" }, { status: 500 });
  }
}
