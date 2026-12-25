"use client";

import { useEffect, useState } from "react";
import { Package, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Product } from "@/types/type";

export default function MasterProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/inventory/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setLoading(false);
      });
  }, []);

  // Fungsi untuk menerjemahkan tipe produk Odoo ke bahasa Indonesia
  const translateType = (type: string) => {
    switch (type) {
      case "product":
        return "Storable (Barang Fisik)";
      case "consu":
        return "Consumable (Bahan Habis Pakai)";
      case "service":
        return "Jasa / Layanan";
      default:
        return type;
    }
  };

  const { query, setQuery, found } = useSearch(products, (item) => [
    item.name,
    item.default_code,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Pastikan active state-nya sekarang adalah "Inventory" */}
        <DashboardSidebar active="Inventory" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Inventory Management"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul
                Inventory
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Package className="w-6 h-6 text-primary" />
                Master Data Produk
              </h1>
            </div>
          </div>

          {/* Tabel Data */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama atau kode produk..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Kode (SKU)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nama Produk
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tipe
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Harga Jual
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Stok Tersedia
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        Memuat katalog Odoo...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                          {p.default_code || `PRD-${p.id.toString().padStart(4, "0")}`}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {p.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {translateType(p.type)}
                        </td>
                        <td className="px-6 py-4 font-medium text-emerald-600">
                          Rp {p.list_price.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          {/* uom_id dari Odoo berupa array [1, "Units"] */}
                          {p.qty_available}{" "}
                          {Array.isArray(p.uom_id) ? p.uom_id[1] : ""}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada data produk."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
