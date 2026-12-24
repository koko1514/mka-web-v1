"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, CheckCircle, FileText, ShoppingCart, Truck, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { SalesOrderDetail } from "@/types/type";

export default function SalesOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [order, setOrder] = useState<SalesOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchOrderDetails = () => {
    setLoading(true);
    fetch(`/api/sales/orders/${unwrappedParams.id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Gagal mengambil data");
        return res.json();
      })
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [unwrappedParams.id]);

  const handleAction = async (action: "invoice" | "cancel") => {
    if (!confirm(`Apakah Anda yakin ingin melakukan ${action}?`)) return;
    
    setIsProcessing(true);
    try {
      const res = await fetch(`/api/sales/orders/${unwrappedParams.id}/${action}`, {
        method: "POST",
      });
      const data = await res.json();
      
      if (res.ok) {
        alert(data.message || `Berhasil melakukan ${action}!`);
        fetchOrderDetails(); // Refresh UI
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert(`Terjadi kesalahan saat memproses ${action}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeliver = async () => {
    if (!confirm("Apakah Anda yakin ingin memvalidasi pengiriman barang (Outbound) untuk pesanan ini?")) return;

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/sales/orders/${unwrappedParams.id}/deliver`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Pengiriman berhasil divalidasi!");
        fetchOrderDetails(); // Refresh UI
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses pengiriman.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "draft":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">
            Quotation
          </span>
        );
      case "sent":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-blue-100 text-blue-700 border border-blue-200">
            Quotation Sent
          </span>
        );
      case "sale":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
            Sales Order
          </span>
        );
      case "done":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-purple-100 text-purple-700 border border-blue-200">
            Locked / Done
          </span>
        );
      case "cancel":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-rose-100 text-rose-700 border border-rose-200">
            Cancelled
          </span>
        );
    }
  };

  const getPartnerName = (partner: [number, string] | number | string | false) => {
    return Array.isArray(partner) ? partner[1] : partner;
  };

  const formatDate = (dateStr: string | false | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Sales" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-6xl mx-auto">
            {/* Navigasi & Judul */}
            <div className="mb-6 flex flex-col gap-2">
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
                <p className="text-slate-500 font-medium">Memuat Data SPK...</p>
              </div>
            ) : !order ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-700">
                  Data Tidak Ditemukan
                </h2>
                <p className="text-slate-500 mt-2">
                  Sales Order dengan ID tersebut tidak ada.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {/* Header Odoo-like */}
                <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <FileText className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-slate-800">
                        {order.name}
                      </h1>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {order.state === "sale" && order.delivery_status !== "full" && (
                      <button 
                        onClick={handleDeliver}
                        disabled={isProcessing}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 font-bold text-sm transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md shadow-emerald-200"
                      >
                        {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Truck className="w-4 h-4" />}
                        VALIDATE DELIVERY
                      </button>
                    )}
                    {order.state !== "cancel" && (!order.invoice_ids || order.invoice_ids.length === 0) && (
                      <button 
                        onClick={() => handleAction("invoice")}
                        disabled={isProcessing}
                        className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 font-medium text-sm transition-colors disabled:opacity-50"
                      >
                        {isProcessing ? "Processing..." : "Create Invoice"}
                      </button>
                    )}
                    {order.state !== "cancel" && order.state !== "done" && (!order.invoice_ids || order.invoice_ids.length === 0) && (
                      <button 
                        onClick={() => handleAction("cancel")}
                        disabled={isProcessing}
                        className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-50 font-medium text-sm transition-colors disabled:opacity-50"
                      >
                        Cancel
                      </button>
                    )}
                    <div className="ml-2">
                      {getStatusBadge(order.state)}
                    </div>
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-slate-100">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Pelanggan (Customer)
                      </label>
                      <p className="font-semibold text-slate-800 text-lg">
                        {getPartnerName(order.partner_id) || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Alamat Tagihan (Invoice Address)
                      </label>
                      <p className="text-slate-600">
                        {getPartnerName(order.partner_invoice_id) || "-"}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Alamat Pengiriman (Delivery Address)
                      </label>
                      <p className="text-slate-600">
                        {getPartnerName(order.partner_shipping_id) || "-"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Tanggal Order
                      </label>
                      <p className="font-medium text-slate-800">
                        {formatDate(order.date_order)}
                      </p>
                    </div>
                    {order.validity_date && (
                      <div>
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                          Berlaku Sampai
                        </label>
                        <p className="font-medium text-slate-800">
                          {formatDate(order.validity_date)}
                        </p>
                      </div>
                    )}
                    <div>
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        Syarat Pembayaran
                      </label>
                      <p className="font-medium text-slate-800">
                        {getPartnerName(order.payment_term_id) || "Kontan"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order Lines */}
                <div className="p-0">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5 text-primary" />
                      Order Lines
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4 font-semibold text-slate-600">
                            Produk
                          </th>
                          <th className="px-6 py-4 font-semibold text-slate-600">
                            Deskripsi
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
                        {order.order_line_details &&
                        order.order_line_details.length > 0 ? (
                          order.order_line_details.map((line) => (
                            <tr key={line.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4 font-medium text-slate-800">
                                {getPartnerName(line.product_id)}
                              </td>
                              <td className="px-6 py-4 text-slate-600">
                                {line.name}
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right font-medium">
                                {line.product_uom_qty}
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right">
                                Rp {line.price_unit?.toLocaleString("id-ID")}
                              </td>
                              <td className="px-6 py-4 text-slate-800 font-bold text-right">
                                Rp {line.price_subtotal?.toLocaleString("id-ID")}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={5}
                              className="text-center py-8 text-slate-500"
                            >
                              Tidak ada produk dalam pesanan ini.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Totals */}
                <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end">
                  <div className="w-full sm:w-1/2 md:w-1/3 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">
                        Untaxed Amount:
                      </span>
                      <span className="text-slate-800 font-semibold">
                        Rp {order.amount_untaxed?.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-slate-500 font-medium">Taxes:</span>
                      <span className="text-slate-800 font-semibold">
                        Rp {order.amount_tax?.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="h-px bg-slate-200 w-full my-2"></div>
                    <div className="flex justify-between items-center text-lg">
                      <span className="text-slate-800 font-bold">Total:</span>
                      <span className="text-primary font-black">
                        Rp {order.amount_total?.toLocaleString("id-ID")}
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
