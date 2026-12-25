"use client";

import { useEffect, useState } from "react";
import { ArrowUpFromLine, ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { OutboundItem } from "@/types/type";

export default function OutboundPage() {
  const [outbound, setOutbound] = useState<OutboundItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/inventory/outbound")
      .then((res) => res.json())
      .then((data) => {
        setOutbound(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(outbound, (item) => [
    item.name,
    item.partner_id,
    item.origin,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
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
                <ArrowUpFromLine className="w-6 h-6 text-primary" />
                Outbound (Pengiriman Barang)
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
                  placeholder="Cari referensi (WH/OUT/...)"
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      No. Surat Jalan
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Kirim Ke (Customer)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Dokumen Asal (SO)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Jadwal Pengiriman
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
                        Memuat data pengiriman...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {item.partner_id
                            ? Array.isArray(item.partner_id)
                              ? item.partner_id[1]
                              : item.partner_id
                            : "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {item.origin || "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {item.scheduled_date
                            ? new Date(item.scheduled_date).toLocaleDateString(
                                "id-ID",
                              )
                            : "-"}
                        </td>
                        <td className="px-6 py-4">
                          {item.state === "done" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                              Terkirim (Done)
                            </span>
                          ) : item.state === "assigned" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                              Siap Kirim
                            </span>
                          ) : item.state === "confirmed" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">
                              Menunggu Barang
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                              Draft / Cancelled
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
                        {query ? "Tidak ada data yang cocok." : "Belum ada dokumen pengiriman barang."}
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
