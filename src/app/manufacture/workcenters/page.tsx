"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Workcenter } from "@/types/type";

export default function WorkCentersPage() {
  const [workcenters, setWorkcenters] = useState<Workcenter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/manufacture/workcenters")
      .then((res) => res.json())
      .then((data) => {
        setWorkcenters(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(workcenters, (item) => [
    item.name,
    item.code,
  ]);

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
                <Activity className="w-6 h-6 text-primary" />
                Work Centers (Stasiun Kerja)
              </h1>
            </div>
            {/* <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium">
              <Plus className="w-4 h-4" /> Tambah Stasiun
            </button> */}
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
                  placeholder="Cari stasiun kerja..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Kode
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nama Stasiun Kerja
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-center">
                      Efisiensi
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Biaya per Jam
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
                        Memuat data stasiun kerja...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((wc) => (
                      <tr key={wc.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-mono text-xs text-slate-500">
                          {wc.code || "-"}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {wc.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600 text-center">
                          {wc.time_efficiency}%
                        </td>
                        <td className="px-6 py-4 font-medium text-rose-600 text-right">
                          Rp {wc.costs_hour.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada stasiun kerja."}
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
