"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, FileText, ShoppingCart, Send, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { SalesOrderDetail } from "@/types/type";

export default function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [quotation, setQuotation] = useState<SalesOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchQuotationDetails = () => {
    setLoading(true);
    fetch(`/api/sales/quotations/${unwrappedParams.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil data");
        return res.json();
      })
      .then((data) => {
        setQuotation(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchQuotationDetails();
  }, [unwrappedParams.id]);

  const handleSend = async () => {
    if (!confirm("Kirim penawaran ini ke pelanggan?")) return;
    
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/sales/quotations/${unwrappedParams.id}/send`, {
        method: "POST",
      });
      const data = await res.json();
      
      if (res.ok) {
        alert("Penawaran berhasil dikirim!");
        fetchQuotationDetails();
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan sistem.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "draft":
        return <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">Draft Quotation</span>;
      case "sent":
        return <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-blue-100 text-blue-700 border border-blue-200">Quotation Sent</span>;
      default:
        return <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">{state}</span>;
    }
  };

  const getPartnerName = (partner: [number, string] | false | string | null) => {
    return Array.isArray(partner) ? partner[1] : partner;
  };

  const formatDate = (dateStr: string | false | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Sales" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <button
                onClick={() => router.back()}
                className="flex items-center text-sm text-primary hover:underline w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-slate-500 font-medium">Memuat Detail Penawaran...</p>
              </div>
            ) : !quotation ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-700">Data Tidak Ditemukan</h2>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-slate-800">{quotation.name}</h1>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Quotation Document</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {quotation.state === "draft" && (
                      <button 
                        onClick={handleSend}
                        disabled={isProcessing}
                        className="bg-primary text-white px-6 py-2.5 rounded-xl hover:bg-primary/90 font-bold text-sm transition-all shadow-lg shadow-primary/20 flex items-center gap-2 active:scale-95 disabled:opacity-50"
                      >
                        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send size={16} />}
                        Send to Customer
                      </button>
                    )}
                    {getStatusBadge(quotation.state)}
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-slate-100">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Pelanggan</label>
                      <p className="font-semibold text-slate-800 text-lg">{getPartnerName(quotation.partner_id) || "-"}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Alamat Tagihan</label>
                      <p className="text-slate-600">{getPartnerName(quotation.partner_invoice_id) || "-"}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Tanggal</label>
                      <p className="font-medium text-slate-800">{formatDate(quotation.date_order)}</p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Syarat Pembayaran</label>
                      <p className="font-medium text-slate-800">{getPartnerName(quotation.payment_term_id) || "Kontan"}</p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-6 py-4 font-semibold text-slate-600">Produk</th>
                        <th className="px-6 py-4 font-semibold text-slate-600">Deskripsi</th>
                        <th className="px-6 py-4 font-semibold text-slate-600 text-right">Qty</th>
                        <th className="px-6 py-4 font-semibold text-slate-600 text-right">Harga</th>
                        <th className="px-6 py-4 font-semibold text-slate-600 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {quotation.order_line_details?.map((line) => (
                        <tr key={line.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 font-medium text-slate-800">{getPartnerName(line.product_id)}</td>
                          <td className="px-6 py-4 text-slate-600">{line.name}</td>
                          <td className="px-6 py-4 text-slate-800 text-right font-medium">{line.product_uom_qty}</td>
                          <td className="px-6 py-4 text-slate-800 text-right">Rp {line.price_unit?.toLocaleString("id-ID")}</td>
                          <td className="px-6 py-4 text-slate-800 font-bold text-right">Rp {line.price_subtotal?.toLocaleString("id-ID")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <div className="w-full sm:w-1/3 space-y-3 text-right">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Untaxed:</span>
                      <span className="text-slate-800 font-semibold">Rp {quotation.amount_untaxed?.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Taxes:</span>
                      <span className="text-slate-800 font-semibold">Rp {quotation.amount_tax?.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="h-px bg-slate-200 w-full my-2"></div>
                    <div className="flex justify-between text-lg">
                      <span className="text-slate-800 font-bold">Total:</span>
                      <span className="text-primary font-black">Rp {quotation.amount_total?.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
