"use client";

import { useEffect, useState } from "react";
import { ShoppingCart, ArrowLeft, Search, Plus, Filter, FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { PurchaseOrderListItem } from "@/types/type";
import CreatePurchaseOrderModal from "@/components/inventory/CreatePurchaseOrderModal";

export default function PurchaseOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<PurchaseOrderListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchOrders = () => {
    setLoading(true);
    fetch("/api/purchase/orders")
      .then((res) => res.json())
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "purchase":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 uppercase">
            Purchase Order
          </span>
        );
      case "sent":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700 border border-blue-200 uppercase">
            RFQ Sent
          </span>
        );
      case "draft":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200 uppercase">
            RFQ (Draft)
          </span>
        );
      case "to approve":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700 border border-amber-200 uppercase">
            To Approve
          </span>
        );
      case "done":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-purple-100 text-purple-700 border border-purple-200 uppercase">
            Locked
          </span>
        );
      case "cancel":
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-red-100 text-red-700 border border-red-200 uppercase">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200 uppercase">
            {state}
          </span>
        );
    }
  };

  const filteredOrders = orders.filter((order) =>
    order.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (Array.isArray(order.partner_id) && order.partner_id[1].toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Inventory Management" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Inventory Management"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Inventory
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <ShoppingCart className="w-6 h-6 text-primary" />
                Manage Purchase Orders
              </h1>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium shadow-md shadow-primary/20 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Buat PO Baru
            </button>
          </div>

          {/* Tabel Data */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari PO atau Supplier..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">Nomor PO</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Supplier</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Tgl Order</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Total Harga</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-500">
                        Memuat data Odoo...
                      </td>
                    </tr>
                  ) : filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => (
                      <tr 
                        key={order.id} 
                        className="hover:bg-slate-50 transition-colors group cursor-pointer"
                        onClick={() => router.push(`/inventory/purchase/${order.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary">
                          {order.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {Array.isArray(order.partner_id) ? order.partner_id[1] : order.partner_id}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {order.date_order ? new Date(order.date_order).toLocaleDateString("id-ID") : "-"}
                        </td>
                        <td className="px-6 py-4 font-medium text-slate-800">
                          Rp {order.amount_total.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(order.state)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-500">
                        Belum ada dokumen Purchase Order.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <CreatePurchaseOrderModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchOrders}
      />
    </div>
  );
}
