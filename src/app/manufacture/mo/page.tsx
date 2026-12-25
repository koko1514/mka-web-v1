"use client";

import { useEffect, useState } from "react";
import { Wrench, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { ManufacturingOrder } from "@/types/type";

export default function ManufacturingOrdersPage() {
  const [orders, setOrders] = useState<ManufacturingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/manufacture/mo")
      .then((res) => res.json())
      .then((data: ManufacturingOrder[]) => {
        setOrders(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(orders, (item) => [
    item.name,
    item.product_id,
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
                <Wrench className="w-6 h-6 text-primary" />
                Manufacturing Orders (MO)
              </h1>
            </div>
            {/* <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium">
              <Plus className="w-4 h-4" /> Buat Perintah Kerja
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
                  placeholder="Cari referensi MO (WH/MO/...)"
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Referensi (MO)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Produk yang Dirakit
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Jumlah
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Jadwal Mulai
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
                        Memuat perintah kerja...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((order) => (
                      <tr 
                        key={order.id} 
                        className="hover:bg-slate-50 cursor-pointer group"
                        onClick={() => router.push(`/manufacture/mo/${order.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary transition-colors">
                          {order.name}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {Array.isArray(order.product_id)
                            ? order.product_id[1]
                            : order.product_id}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700">
                          {order.product_qty} Units
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {order.date_start
                            ? new Date(order.date_start).toLocaleDateString(
                                "id-ID",
                              )
                            : "-"}
                        </td>
                        <td className="px-6 py-4">
                          {order.state === "done" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700">
                              Selesai (Done)
                            </span>
                          ) : order.state === "progress" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700">
                              Sedang Diproses
                            </span>
                          ) : order.state === "confirmed" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                              Menunggu (Confirmed)
                            </span>
                          ) : order.state === "to_close" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-700">
                              Siap Ditutup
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
                        {query ? "Tidak ada data yang cocok." : "Belum ada perintah kerja (MO)."}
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
