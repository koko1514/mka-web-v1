"use client";

import { useEffect, useState } from "react";
import { PieChart, ArrowLeft, TrendingUp, Scale } from "lucide-react";
import Link from "next/link";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { FinancialReport, FinancialAccount } from "@/types/type";

export default function FinancialReportsPage() {
  const [report, setReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/accounting/reports", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setReport(data);
        setLoading(false);
      });
  }, []);

  const formatRp = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount || 0);
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Accounting" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <Link
              href="/admin/dashboard?tab=Accounting"
              className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
            >
              <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Accounting
            </Link>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <PieChart className="w-6 h-6 text-primary" />
              Laporan Keuangan (Financial Reports)
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Dihitung secara real-time dari Buku Besar Odoo.
            </p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Menghitung laporan keuangan...
            </div>
          ) : report && !report.error ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* === PROFIT & LOSS CARD === */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-4 mb-4">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  Profit & Loss (Laba Rugi)
                </h2>

                {/* Pendapatan */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-slate-600 uppercase mb-2">
                    Pendapatan (Income)
                  </h3>
                  {report.profitAndLoss.income.map(
                    (item: FinancialAccount, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed"
                      >
                        <span className="text-slate-700">{item.name}</span>
                        <span className="font-medium">
                          {formatRp(item.balance)}
                        </span>
                      </div>
                    ),
                  )}
                  <div className="flex justify-between text-sm font-bold mt-2 text-emerald-700 bg-emerald-50 p-2 rounded">
                    <span>Total Pendapatan</span>
                    <span>{formatRp(report.profitAndLoss.totalIncome)}</span>
                  </div>
                </div>

                {/* Beban */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-slate-600 uppercase mb-2">
                    Beban (Expense)
                  </h3>
                  {report.profitAndLoss.expense.map(
                    (item: FinancialAccount, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed"
                      >
                        <span className="text-slate-700">{item.name}</span>
                        <span className="font-medium text-rose-600">
                          {formatRp(item.balance)}
                        </span>
                      </div>
                    ),
                  )}
                  <div className="flex justify-between text-sm font-bold mt-2 text-rose-700 bg-rose-50 p-2 rounded">
                    <span>Total Beban</span>
                    <span>{formatRp(report.profitAndLoss.totalExpense)}</span>
                  </div>
                </div>

                {/* Laba Bersih */}
                <div
                  className={`flex justify-between text-lg font-bold p-4 rounded-lg mt-auto ${report.profitAndLoss.netProfit >= 0 ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"}`}
                >
                  <span>Laba Bersih (Net Profit)</span>
                  <span>{formatRp(report.profitAndLoss.netProfit)}</span>
                </div>
              </div>

              {/* === BALANCE SHEET CARD === */}
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2 border-b pb-4 mb-4">
                  <Scale className="w-5 h-5 text-blue-500" />
                  Balance Sheet (Neraca)
                </h2>

                {/* Aset */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-slate-600 uppercase mb-2">
                    Aset (Harta)
                  </h3>
                  {report.balanceSheet.assets.map(
                    (item: FinancialAccount, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed"
                      >
                        <span className="text-slate-700">{item.name}</span>
                        <span className="font-medium">
                          {formatRp(item.balance)}
                        </span>
                      </div>
                    ),
                  )}
                  <div className="flex justify-between text-sm font-bold mt-2 text-blue-700 bg-blue-50 p-2 rounded">
                    <span>Total Aset</span>
                    <span>{formatRp(report.balanceSheet.totalAssets)}</span>
                  </div>
                </div>

                {/* Kewajiban & Modal */}
                <div className="mb-6">
                  <h3 className="text-sm font-bold text-slate-600 uppercase mb-2">
                    Kewajiban & Modal
                  </h3>
                  {report.balanceSheet.liabilities.map(
                    (item: FinancialAccount, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed"
                      >
                        <span className="text-slate-700">{item.name}</span>
                        <span className="font-medium text-amber-600">
                          {formatRp(item.balance)}
                        </span>
                      </div>
                    ),
                  )}
                  {report.balanceSheet.equity.map(
                    (item: FinancialAccount, i: number) => (
                      <div
                        key={i}
                        className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed"
                      >
                        <span className="text-slate-700">{item.name}</span>
                        <span className="font-medium text-purple-600">
                          {formatRp(item.balance)}
                        </span>
                      </div>
                    ),
                  )}

                  {/* Ekuitas Laba Berjalan (Diambil dari P&L) */}
                  <div className="flex justify-between text-sm py-1 border-b border-slate-50 border-dashed">
                    <span className="text-slate-700">Laba Tahun Berjalan</span>
                    <span className="font-medium text-emerald-600">
                      {formatRp(report.profitAndLoss.netProfit)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm font-bold mt-2 text-slate-800 bg-slate-100 p-2 rounded">
                    <span>Total Kewajiban & Modal</span>
                    <span>
                      {formatRp(
                        report.balanceSheet.totalLiabilities +
                          report.balanceSheet.totalEquity +
                          report.profitAndLoss.netProfit,
                      )}
                    </span>
                  </div>
                </div>

                {/* Pengecekan Balance */}
                <div
                  className={`text-center text-xs font-bold p-2 rounded ${Math.round(report.balanceSheet.totalAssets) === Math.round(report.balanceSheet.totalLiabilities + report.balanceSheet.totalEquity + report.profitAndLoss.netProfit) ? "text-emerald-600 bg-emerald-50" : "text-rose-600 bg-rose-50"}`}
                >
                  {Math.round(report.balanceSheet.totalAssets) ===
                  Math.round(
                    report.balanceSheet.totalLiabilities +
                      report.balanceSheet.totalEquity +
                      report.profitAndLoss.netProfit,
                  )
                    ? "NERACA SEIMBANG (BALANCED) ✅"
                    : "NERACA TIDAK SEIMBANG ⚠️"}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-rose-500 font-bold">
              Gagal memuat laporan. Cek Terminal Next.js Anda.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
