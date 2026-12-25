"use client";

import { useEffect, useState } from "react";
import { Activity, ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { ValuationItem } from "@/types/type";

export default function StockValuationPage() {
  const [valuation, setValuation] = useState<ValuationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // all, raw, finished

  useEffect(() => {
    fetch("/api/inventory/stock")
      .then((res) => res.json())
      .then((data) => {
        setValuation(data);
        setLoading(false);
      });
  }, []);

  // Hitung total seluruh aset di gudang
  const totalRaw = valuation
    .filter(item => item.stock_type === "raw")
    .reduce((sum, item) => sum + item.qty_available * item.standard_price, 0);

  const totalFinished = valuation
    .filter(item => item.stock_type === "finished")
    .reduce((sum, item) => sum + item.qty_available * item.standard_price, 0);

  const totalGudang = totalRaw + totalFinished;

  const filteredValuation = activeTab === "all" 
    ? valuation 
    : valuation.filter(item => item.stock_type === activeTab);

  const { query, setQuery, found } = useSearch(filteredValuation, (item) => [
    item.name,
    item.default_code,
    item.category_name,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Inventory" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Link
                href="/admin/dashboard?tab=Inventory Management"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul
                Inventory
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Activity className="w-6 h-6 text-primary" />
                Stock Valuation
              </h1>
            </div>
            
            {/* Widget Total Aset */}
            {!loading && (
              <div className="flex flex-wrap gap-4">
                <div className="bg-white border border-slate-200 px-5 py-3 rounded-xl shadow-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Raw Materials
                  </p>
                  <p className="text-lg font-bold text-slate-700">
                    Rp {totalRaw.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="bg-white border border-slate-200 px-5 py-3 rounded-xl shadow-sm">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Finished Goods
                  </p>
                  <p className="text-lg font-bold text-slate-700">
                    Rp {totalFinished.toLocaleString("id-ID")}
                  </p>
                </div>
                <div className="bg-emerald-600 px-5 py-3 rounded-xl shadow-lg shadow-emerald-100 border border-emerald-500">
                  <p className="text-[10px] text-emerald-100 font-bold uppercase tracking-wider">
                    Total Aset Gudang
                  </p>
                  <p className="text-lg font-bold text-white">
                    Rp {totalGudang.toLocaleString("id-ID")}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-6">
            {[
              { id: "all", label: "Semua Produk", count: valuation.length },
              { id: "raw", label: "Raw Materials", count: valuation.filter(i => i.stock_type === 'raw').length },
              { id: "finished", label: "Finished Goods", count: valuation.filter(i => i.stock_type === 'finished').length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "bg-white text-slate-500 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {tab.label} <span className={`ml-2 text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100'}`}>{tab.count}</span>
              </button>
            ))}
          </div>

          {/* Tabel Data */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari produk..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Produk
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Kategori
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Stok Riil
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Harga Modal
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                      Total Valuasi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-12 text-slate-500"
                      >
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          Menghitung valuasi aset...
                        </div>
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-slate-800">{item.name}</p>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">{item.default_code || "NO-SKU"}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${
                            item.stock_type === 'finished' 
                            ? 'bg-blue-50 text-blue-600 border-blue-100' 
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}>
                            {item.category_name}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-bold text-slate-700 text-right">
                          {item.qty_available}{" "}
                          <span className="text-[10px] font-normal text-slate-400">
                            {Array.isArray(item.uom_id) ? item.uom_id[1] : ""}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-500 text-right text-xs">
                          Rp {item.standard_price.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 font-bold text-emerald-600 text-right">
                          Rp{" "}
                          {(
                            item.qty_available * item.standard_price
                          ).toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-12 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Tidak ada stok fisik di kategori ini."}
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
