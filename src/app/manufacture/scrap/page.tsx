"use client";

import { useEffect, useState } from "react";
import { PackageX, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Scrap } from "@/types/type";

export default function ScrapPage() {
  const [scraps, setScraps] = useState<Scrap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/manufacture/scrap")
      .then((res) => res.json())
      .then((data) => {
        setScraps(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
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
                <PackageX className="w-6 h-6 text-rose-500" />
                Scrap Management (Barang Rusak)
              </h1>
            </div>
            <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium">
              <Plus className="w-4 h-4" /> Catat Barang Rusak
            </button>
          </div>

          {/* Tabel Data */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari referensi (SP/)..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Referensi (SP)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Produk Rusak / Sisa
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Jumlah Dibuang
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tanggal Eksekusi
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Status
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
                        Memuat data scrap...
                      </td>
                    </tr>
                  ) : scraps.length > 0 ? (
                    scraps.map((scrap) => (
                      <tr key={scrap.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {scrap.name}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {Array.isArray(scrap.product_id)
                            ? scrap.product_id[1]
                            : scrap.product_id}
                        </td>
                        <td className="px-6 py-4 font-bold text-rose-600">
                          {scrap.scrap_qty}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            {Array.isArray(scrap.product_uom_id)
                              ? scrap.product_uom_id[1]
                              : ""}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {scrap.date_done
                            ? new Date(scrap.date_done).toLocaleDateString(
                                "id-ID",
                              )
                            : "-"}
                        </td>
                        <td className="px-6 py-4">
                          {scrap.state === "done" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                              Dibuang (Done)
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                              Draft
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        Pabrik aman! Belum ada barang rusak atau sisa.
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
