"use client";

import { useEffect, useState, use } from "react";
import {
  ArrowLeft,
  FileSpreadsheet,
  Calendar,
  User,
  CreditCard,
  Receipt,
  Send,
  CheckCircle,
  Printer,
} from "lucide-react";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { InvoiceDetail } from "@/types/type";

export default function InvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [actionType, setActionType] = useState<string | null>(null);

  const fetchInvoiceDetails = () => {
    setLoading(true);
    fetch(`/api/accounting/invoices/${unwrappedParams.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil data");
        return res.json();
      })
      .then((data) => {
        setInvoice(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchInvoiceDetails();
  }, [unwrappedParams.id]);

  const handleAction = async (action: "send" | "pay") => {
    const labels: Record<string, string> = {
      send: "mengkonfirmasi dan mengirim invoice ini ke pelanggan",
      pay: "mendaftarkan pembayaran penuh untuk invoice ini",
    };
    if (!confirm(`Apakah Anda yakin ingin ${labels[action]}?`)) return;

    setIsProcessing(true);
    setActionType(action);
    try {
      const res = await fetch(
        `/api/accounting/invoices/${unwrappedParams.id}/${action}`,
        { method: "POST" }
      );
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "Berhasil!");
        fetchInvoiceDetails();
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses aksi.");
    } finally {
      setIsProcessing(false);
      setActionType(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (state: string, paymentState: string) => {
    if (state === "draft") {
      return (
        <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">
          Draft
        </span>
      );
    }
    if (paymentState === "paid" || paymentState === "in_payment") {
      return (
        <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
          Lunas
        </span>
      );
    } else if (paymentState === "partial") {
      return (
        <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-amber-100 text-amber-700 border border-amber-200">
          Cicilan
        </span>
      );
    } else {
      return (
        <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-rose-100 text-rose-700 border border-rose-200">
          Belum Bayar
        </span>
      );
    }
  };

  const getPartnerName = (
    partner: [number, string] | number | string | false
  ) => {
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

  const isAlreadyPaid =
    invoice?.payment_state === "paid" ||
    invoice?.payment_state === "in_payment";

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Accounting" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* Navigasi */}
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
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 font-medium">
                  Memuat Data Invoice...
                </p>
              </div>
            ) : !invoice ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-700">
                  Data Tidak Ditemukan
                </h2>
                <p className="text-slate-500 mt-2">
                  Invoice dengan ID tersebut tidak ada.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {/* Header Section */}
                <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <FileSpreadsheet className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-slate-800">
                        {invoice.name}
                      </h1>
                      <p className="text-slate-500 text-sm font-medium">
                        Customer Invoice
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Tombol Send — tampil kalau invoice masih draft ATAU sudah posted tapi belum dikirim */}
                    {(!invoice.is_move_sent) && (
                      <button
                        onClick={() => handleAction("send")}
                        disabled={isProcessing}
                        className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing && actionType === "send" ? (
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Kirim Invoice
                      </button>
                    )}

                    {/* Tombol Pay — hanya tampil kalau sudah posted dan belum lunas */}
                    {invoice.state === "posted" && !isAlreadyPaid && (
                      <button
                        onClick={() => handleAction("pay")}
                        disabled={isProcessing}
                        className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isProcessing && actionType === "pay" ? (
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        Tandai Lunas
                      </button>
                    )}

                    {/* Tombol Print — selalu tampil */}
                    <button
                      onClick={handlePrint}
                      className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-slate-50 transition-colors print:hidden"
                    >
                      <Printer className="w-4 h-4" />
                      Cetak
                    </button>

                    {/* Status Badge */}
                    <div className="ml-1">
                      {getStatusBadge(invoice.state, invoice.payment_state)}
                    </div>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-slate-100">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <User className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Pelanggan
                        </label>
                        <p className="font-semibold text-slate-800">
                          {getPartnerName(invoice.partner_id) || "-"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Calendar className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Tanggal Invoice
                        </label>
                        <p className="font-medium text-slate-800">
                          {formatDate(invoice.invoice_date)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <Calendar className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Jatuh Tempo
                        </label>
                        <p className="font-medium text-slate-800">
                          {formatDate(invoice.invoice_date_due)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg">
                        <CreditCard className="w-4 h-4 text-slate-500" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Status Pembayaran
                        </label>
                        <p className="font-medium text-slate-800 capitalize">
                          {invoice.payment_state?.replace("_", " ") || "Draft"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lines Table */}
                <div className="p-0">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm uppercase tracking-wider">
                      <Receipt className="w-4 h-4 text-primary" />
                      Rincian Tagihan
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4 font-semibold text-slate-600">
                            Produk
                          </th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                            Kuantitas
                          </th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                            Harga Satuan
                          </th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">
                            Subtotal
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoice.invoice_line_details &&
                        invoice.invoice_line_details.length > 0 ? (
                          invoice.invoice_line_details.map((line) => (
                            <tr key={line.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4">
                                <div className="font-medium text-slate-800">
                                  {getPartnerName(line.product_id)}
                                </div>
                                <div className="text-xs text-slate-500 mt-0.5">
                                  {line.name}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right font-medium">
                                {line.quantity}
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right">
                                Rp {line.price_unit?.toLocaleString("id-ID")}
                              </td>
                              <td className="px-6 py-4 text-slate-800 font-bold text-right">
                                Rp{" "}
                                {line.price_subtotal?.toLocaleString("id-ID")}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={4}
                              className="text-center py-8 text-slate-500 italic"
                            >
                              Tidak ada rincian produk dalam invoice ini.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals Section */}
                <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <div className="w-full sm:w-1/2 md:w-1/3 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">
                        Dasar Pengenaan Pajak (DPP):
                      </span>
                      <span className="text-slate-800 font-semibold">
                        Rp {invoice.amount_untaxed?.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Pajak:</span>
                      <span className="text-slate-800 font-semibold">
                        Rp {invoice.amount_tax?.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="h-px bg-slate-200 w-full my-2"></div>
                    <div className="flex justify-between items-center text-base">
                      <span className="text-slate-800 font-bold">Total:</span>
                      <span className="text-primary font-black">
                        Rp {invoice.amount_total?.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-lg mt-2 p-3 bg-white rounded-lg border border-slate-200">
                      <span className="text-slate-800 font-bold">
                        Sisa Tagihan:
                      </span>
                      <span
                        className={`font-black ${invoice.amount_residual > 0 ? "text-rose-600" : "text-emerald-600"}`}
                      >
                        Rp {invoice.amount_residual?.toLocaleString("id-ID")}
                      </span>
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
