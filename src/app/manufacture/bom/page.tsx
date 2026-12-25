"use client";

import { useEffect, useState } from "react";
import { ClipboardList, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { BoM } from "@/types/type";

export default function BoMPage() {
  const [boms, setBoms] = useState<BoM[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/manufacture/bom")
      .then((res) => res.json())
      .then((data) => {
        setBoms(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(boms, (item) => [
    item.product_tmpl_id,
    item.code,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Pastikan active state-nya sekarang adalah "Manufacture" */}
        <DashboardSidebar active="Manufacture" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Manufacture"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul
                Manufacture
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-primary" />
                Bill of Materials (BoM)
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
                  placeholder="Cari produk jadi..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Produk Jadi (Hasil)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Referensi
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Jumlah Dihasilkan
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tipe BoM
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-slate-500"
                      >
                        Memuat resep produksi...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((bom) => (
                      <tr key={bom.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {Array.isArray(bom.product_tmpl_id)
                            ? bom.product_tmpl_id[1]
                            : bom.product_tmpl_id}
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                          {bom.code || "-"}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          {bom.product_qty} Units
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                              bom.type === "normal"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-purple-100 text-purple-700"
                            }`}
                          >
                            {bom.type === "normal"
                              ? "Manufacture"
                              : "Kit / Phantom"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada Bill of Materials."}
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
