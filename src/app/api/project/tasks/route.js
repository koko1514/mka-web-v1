export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

export async function GET() {
  try {
    const tasks = await executeOdoo("project.task", "search_read", [
      [
        [], // Ambil semua tugas/task
      ],
      {
        fields: [
          "name",
          "project_id",
          "user_ids",
          "stage_id",
          "date_deadline",
          "description",
        ],
        limit: 50,
        order: "id desc",
      },
    ]);

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("API Error Tasks:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, date_deadline, description, project_id } = body;

    // Validasi input wajib
    if (!name) {
      return NextResponse.json(
        { error: "Nama Tugas harus diisi!" },
        { status: 400 },
      );
    }

    // Merakit kargo data yang akan dikirim ke Odoo
    const payload = { name: name };

    // Jika user mengisi data opsional, masukkan ke dalam kargo
    if (date_deadline) payload.date_deadline = date_deadline;
    if (description) payload.description = description;
    if (project_id) payload.project_id = parseInt(project_id);

    // Perintahkan Odoo untuk Create data
    const newTaskId = await executeOdoo("project.task", "create", [[payload]]);

    return NextResponse.json({
      success: true,
      message: "Tugas lengkap berhasil dibuat!",
      id: newTaskId,
    });
  } catch (error) {
    console.error("API Error Create Task:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    // 1. Tangkap data ID yang dikirim dari web
    const body = await request.json();
    const taskId = body.id;

    if (!taskId) {
      return NextResponse.json(
        { error: "ID Tugas tidak ditemukan!" },
        { status: 400 },
      );
    }

    // 2. Perintahkan Odoo untuk menghapus data (method: "unlink")
    await executeOdoo("project.task", "unlink", [
      [parseInt(taskId)], // Odoo butuh array berisi ID yang ingin dihapus
    ]);

    return NextResponse.json({
      success: true,
      message: "Tugas berhasil dihapus!",
    });
  } catch (error) {
    console.error("API Error Delete Task:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, name } = body;

    // Validasi data
    if (!id || !name) {
      return NextResponse.json(
        { error: "ID dan Nama Tugas harus diisi!" },
        { status: 400 },
      );
    }

    // Perintahkan Odoo untuk Update data (method: "write")
    // Format yang benar: [ [ [ids], {fields} ] ]
    // Elemen pertama array luar adalah list positional arguments untuk Odoo.
    await executeOdoo("project.task", "write", [
      [
        [parseInt(id)], // List ID yang akan diubah
        { name: name }, // Objek field yang akan diubah
      ],
    ]);

    return NextResponse.json({
      success: true,
      message: "Data tugas berhasil diperbarui!",
    });
  } catch (error) {
    console.error("API Error Update Task:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}