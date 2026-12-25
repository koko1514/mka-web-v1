"use client";

import { useEffect, useState } from "react";
import { Clock, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Timesheet } from "@/types/type";

export default function TimesheetsPage() {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/project/timesheets")
      .then((res) => res.json())
      .then((data) => {
        setTimesheets(data);
        setLoading(false);
      });
  }, []);

  // Fungsi untuk mengubah desimal jam (misal 1.5) menjadi format Jam:Menit (01:30)
  const formatHours = (decimalHours: number) => {
    const hours = Math.floor(decimalHours);
    const minutes = Math.round((decimalHours - hours) * 60);
    return `${hours}j ${minutes}m`;
  };

  const { query, setQuery, found } = useSearch(timesheets, (item) => [
    item.name,
    item.employee_id,
    item.project_id,
    item.task_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Project" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Project"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Project
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Clock className="w-6 h-6 text-primary" />
                Timesheets (Jam Kerja)
              </h1>
            </div>
            {/* <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium">
              <Plus className="w-4 h-4" /> Catat Jam Kerja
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
                  placeholder="Cari deskripsi kerja..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Teknisi (Pegawai)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Proyek & Tugas
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Deskripsi Pekerjaan
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Durasi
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
                        Memuat log jam kerja...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((ts) => (
                      <tr key={ts.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-slate-600">
                          {ts.date
                            ? new Date(ts.date).toLocaleDateString("id-ID")
                            : "-"}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {ts.employee_id
                            ? Array.isArray(ts.employee_id)
                              ? ts.employee_id[1]
                              : ts.employee_id
                            : "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          <span className="font-semibold block">
                            {ts.project_id
                              ? Array.isArray(ts.project_id)
                                ? ts.project_id[1]
                                : ts.project_id
                              : "-"}
                          </span>
                          <span className="text-xs text-slate-400">
                            {ts.task_id
                              ? Array.isArray(ts.task_id)
                                ? ts.task_id[1]
                                : ts.task_id
                              : ""}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 italic">
                          &quot;{ts.name}&quot;
                        </td>
                        <td className="px-6 py-4 font-bold text-emerald-600 text-right">
                          {formatHours(ts.unit_amount)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada catatan jam kerja teknisi."}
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
