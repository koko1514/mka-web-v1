"use client";

import { useEffect, useState } from "react";
import { FileText, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { SalesOrderDetail } from "@/types/type";
import CreateQuotationModal from "@/components/sales/CreateQuotationModal";

export default function QuotationsPage() {
  const [quotations, setQuotations] = useState<SalesOrderDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const router = useRouter();

  const fetchQuotations = () => {
    setLoading(true);
    fetch("/api/sales/quotations")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setQuotations(data);
        } else if (data.error) {
          console.error("API Error:", data.error);
          setQuotations([]);
        } else {
          setQuotations([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal load quotations:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchQuotations();
  }, []);


  const { query, setQuery, found } = useSearch(quotations, (item) => [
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
                <FileText className="w-6 h-6 text-primary" />
                Manage Quotations
              </h1>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium shadow-md shadow-primary/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" /> Buat Penawaran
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
                  placeholder="Cari nomor SQ..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">Nomor (SQ)</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Pelanggan</th>
                    <th className="px-6 py-4 font-semibold text-slate-600">Tanggal</th>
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
                  ) : found.length > 0 ? (
                    found.map((q) => (
                      <tr 
                        key={q.id} 
                        className="hover:bg-slate-50 transition-colors group cursor-pointer"
                        onClick={() => router.push(`/sales/quotations/${q.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary">
                          {q.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {Array.isArray(q.partner_id) ? q.partner_id[1] : q.partner_id}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {q.date_order ? new Date(q.date_order).toLocaleDateString("id-ID") : "-"}
                        </td>
                        <td className="px-6 py-4 font-medium">
                          Rp {q.amount_total.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                              q.state === "sent"
                                ? "bg-blue-100 text-blue-700 border-blue-200"
                                : "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {q.state === "draft" ? "Draft Quotation" : "Quotation Sent"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-500">
                        {query ? "Tidak ada data yang cocok." : "Belum ada dokumen penawaran harga."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      <CreateQuotationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchQuotations}
      />
    </div>
  );
}
