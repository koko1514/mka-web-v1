import { NextResponse } from "next/server";
import { executeOdoo } from "@/lib/odoo";

// GET (Read Single)
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    const products = await executeOdoo("product.template", "search_read", [
      [
        [
          ["id", "=", parseInt(id)],
        ],
      ],
      {
        fields: ["id", "name", "image_1920", "image_1024", "list_price", "description_sale"],
        limit: 1,
      },
    ]);

    if (!products || products.length === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(products[0]);
  } catch (error) {
    console.error("API Error Fetch Single Product:", error);
    return NextResponse.json({ error: "Gagal memproses produk" }, { status: 500 });
  }
}

// UPDATE (U)
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json(); // Data baru dari form

    // Odoo menggunakan method 'write' untuk Update
    // Argumen: [[id], {data_baru}]
    await executeOdoo("product.template", "write", [[parseInt(id)], body]);

    return NextResponse.json({
      success: true,
      message: "Data berhasil diperbarui",
    });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memproses produk" }, { status: 500 });
  }
}

// DELETE (D)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    // Odoo menggunakan method 'unlink' untuk Delete
    // Argumen: [[id]]
    await executeOdoo("product.template", "unlink", [[parseInt(id)]]);

    return NextResponse.json({
      success: true,
      message: "Data berhasil dihapus",
    });
  } catch (error) {
    return NextResponse.json({ error: "Gagal memproses produk" }, { status: 500 });
  }
}
