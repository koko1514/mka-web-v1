"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { SalesOrderDetail } from "@/types/type";
import CreateOrderModal from "@/components/sales/CreateOrderModal";

export default function SalesOrdersPage() {
  const [orders, setOrders] = useState<SalesOrderDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const fetchOrders = () => {
    setLoading(true);
    fetch("/api/sales/orders")
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setLoading(false);
      });
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "draft":
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">Quotation</span>;
      case "sent":
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 border border-blue-200">Quotation Sent</span>;
      case "sale":
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">Sales Order</span>;
      case "done":
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-700 border border-purple-200">Locked / Done</span>;
      case "cancel":
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">Cancelled</span>;
      default:
        return <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">{state}</span>;
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const { query, setQuery, found } = useSearch(orders, (item) => [
    item.name,
    item.partner_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Sales" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Sales"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Sales
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <ShoppingCart className="w-6 h-6 text-primary" />
                Sales Orders (SPK)
              </h1>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Buat SPK Baru
            </button>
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
                  placeholder="Cari nomor SPK..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nomor (SPK)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Pelanggan (PO)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Total Harga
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
                        Memuat data Odoo...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((o) => (
                      <tr 
                        key={o.id} 
                        className="hover:bg-slate-50 cursor-pointer group"
                        onClick={() => router.push(`/sales/orders/${o.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary transition-colors">
                          {o.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {Array.isArray(o.partner_id)
                            ? o.partner_id[1]
                            : o.partner_id}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {o.date_order
                            ? new Date(o.date_order).toLocaleDateString("id-ID")
                            : "-"}
                        </td>
                        <td className="px-6 py-4 font-medium">
                          Rp {o.amount_total.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(o.state)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada Sales Order aktif."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <CreateOrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchOrders}
      />
    </div>
  );
}
