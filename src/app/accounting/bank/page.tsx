"use client";

import { useEffect, useState } from "react";
import {
  Landmark,
  ArrowLeft,
  Search,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Payment } from "@/types/type";

export default function BankAndCashPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/accounting/bank")
      .then((res) => res.json())
      .then((data) => {
        setPayments(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(payments, (item) => [
    item.name,
    item.partner_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Accounting" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Accounting"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul
                Accounting
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Landmark className="w-6 h-6 text-primary" />
                Bank & Cash (Buku Kasir)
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
                  placeholder="Cari referensi (PBNK/PCASH)..."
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
                      Referensi Pembayaran
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Pihak Terkait
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tipe Transaksi
                    </th>
                    <th className="px-6 py-4 font-bold text-slate-800 text-right">
                      Nominal Uang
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
                        Memuat mutasi kas & bank...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 text-slate-600">
                          {pay.date
                            ? new Date(pay.date).toLocaleDateString("id-ID")
                            : "-"}
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {pay.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {pay.partner_id
                            ? Array.isArray(pay.partner_id)
                              ? pay.partner_id[1]
                              : pay.partner_id
                            : "-"}
                        </td>
                        <td className="px-6 py-4 font-medium">
                          {pay.payment_type === "inbound" ? (
                            <span className="flex items-center gap-1 text-emerald-600">
                              <ArrowDownRight className="w-4 h-4" /> Penerimaan
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-rose-600">
                              <ArrowUpRight className="w-4 h-4" /> Pengeluaran
                            </span>
                          )}
                        </td>
                        <td
                          className={`px-6 py-4 font-bold text-right ${pay.payment_type === "inbound" ? "text-emerald-600" : "text-rose-600"}`}
                        >
                          {pay.payment_type === "inbound" ? "+" : "-"} Rp{" "}
                          {pay.amount.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {pay.state === "draft" ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
                              Draft
                            </span>
                          ) : pay.state === "posted" ||
                            pay.state ===
                              "paid" /* <--- TAMBAHKAN pay.state === "paid" DI SINI */ ? (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
                              Sukses (Paid)
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                              Dibatalkan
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
                        {query ? "Tidak ada data yang cocok." : "Belum ada transaksi keluar/masuk."}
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
