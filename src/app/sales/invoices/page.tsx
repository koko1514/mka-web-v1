"use client";

import { useEffect, useState } from "react";
import { Receipt, ArrowLeft, Search, Plus, FileSpreadsheet } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { InvoiceDetail } from "@/types/type";

export default function SalesInvoicesPage() {
  const router = useRouter();
  const [invoices, setInvoices] = useState<InvoiceDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales/invoices")
      .then((res) => res.json())
      .then((data) => {
        setInvoices(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(invoices, (item) => [
    item.name,
    item.partner_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Tetap menggunakan Sidebar Sales karena ini berada di modul Sales */}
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
                <FileSpreadsheet className="w-6 h-6 text-primary" />
                Sales Invoices (Tagihan Penjualan)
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
                  placeholder="Cari nomor Invoice (INV/)..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nomor (INV)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Pelanggan
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tanggal
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Total Tagihan
                    </th>
                    <th className="px-6 py-4 font-bold text-slate-800 text-right">
                      Sisa Tagihan
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-center">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        Memuat data Odoo...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((inv) => (
                      <tr 
                        key={inv.id} 
                        className="hover:bg-slate-100 cursor-pointer transition-colors group"
                        onClick={() => router.push(`/accounting/invoices/${inv.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary transition-colors">
                          {inv.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {inv.partner_id
                            ? Array.isArray(inv.partner_id)
                              ? inv.partner_id[1]
                              : inv.partner_id
                            : "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          <div className="flex flex-col">
                            <span className="font-medium text-slate-700">
                              {inv.invoice_date
                                ? new Date(inv.invoice_date).toLocaleDateString(
                                    "id-ID",
                                  )
                                : "-"}
                            </span>
                            {inv.invoice_date_due && (
                              <span className="text-[10px] text-slate-400">
                                JT: {new Date(inv.invoice_date_due).toLocaleDateString("id-ID")}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 text-right">
                          Rp {inv.amount_total.toLocaleString("id-ID")}
                        </td>
                        <td
                          className={`px-6 py-4 font-bold text-right ${inv.amount_residual > 0 ? "text-rose-600" : "text-emerald-600"}`}
                        >
                          Rp {inv.amount_residual.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {inv.state === "draft" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                              Draft
                            </span>
                          ) : inv.payment_state === "paid" ||
                            inv.payment_state === "in_payment" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
                              Lunas
                            </span>
                          ) : inv.payment_state === "partial" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700 border border-amber-200">
                              Cicilan
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
                              Belum Bayar
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada data Invoice."}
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
