"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, ShoppingCart, Calendar, User, Tag, FileText, Package, Truck, CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { PurchaseOrderDetail, PurchaseOrderLineDetail } from "@/types/type";

export default function PurchaseOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [order, setOrder] = useState<PurchaseOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const getName = (data: [number, string] | number | string | false) => {
    return Array.isArray(data) ? data[1] : data || "-";
  };

  const formatDate = (dateStr: string | false | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const fetchOrderDetails = () => {
    setLoading(true);
    setError(null);
    fetch(`/api/purchase/orders/${unwrappedParams.id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal mengambil data");
        return data;
      })
      .then((data) => {
        setOrder(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [unwrappedParams.id]);

  const handleReceive = async () => {
    if (!confirm("Apakah Anda yakin ingin menerima semua barang dan memvalidasi stok masuk?")) return;

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/purchase/orders/${unwrappedParams.id}/receive`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Barang berhasil diterima!");
        fetchOrderDetails(); // Refresh UI
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat memproses penerimaan barang.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCreateBill = async () => {
    if (!confirm("Apakah Anda yakin ingin membuat Vendor Bill untuk PO ini?")) return;

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/purchase/orders/${unwrappedParams.id}/bill`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok) {
        alert(data.message || "Vendor Bill berhasil dibuat!");
        fetchOrderDetails(); // Refresh UI
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan saat membuat Vendor Bill.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "purchase":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
            Purchase Order
          </span>
        );
      case "sent":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-blue-100 text-blue-700 border border-blue-200">
            RFQ Sent
          </span>
        );
      case "draft":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">
            RFQ (Draft)
          </span>
        );
      default:
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase">
            {state}
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Inventory Management" setActive={() => {}} />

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
                <p className="text-slate-500 font-medium">Memuat Detail PO...</p>
              </div>
            ) : error || !order ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-700">{error || "Data Tidak Ditemukan"}</h2>
                <button
                  onClick={fetchOrderDetails}
                  className="mt-4 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium"
                >
                  Coba Lagi
                </button>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <ShoppingCart className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-slate-800">{order.name}</h1>
                      <p className="text-slate-500 text-sm font-medium">Purchase Order</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {order.state === "purchase" && order.invoice_status === "no" && (
                      <button
                        onClick={handleReceive}
                        disabled={isProcessing}
                        className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700 font-bold text-sm transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md shadow-emerald-200"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Truck className="w-4 h-4" />
                        )}
                        RECEIVE PRODUCTS
                      </button>
                    )}

                    {order.invoice_status === "to invoice" && (
                      <button
                        onClick={handleCreateBill}
                        disabled={isProcessing}
                        className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 font-bold text-sm transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md shadow-blue-200"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                        CREATE BILL
                      </button>
                    )}

                    {order.invoice_status === "invoiced" && (
                      <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-500 rounded-md font-bold text-sm border border-slate-200">
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                        FULLY INVOICED
                      </div>
                    )}
                    <div>{getStatusBadge(order.state)}</div>
                  </div>
                </div>

                {/* Info Utama */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-slate-100">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Supplier</label>
                        <p className="font-bold text-slate-800">{getName(order.partner_id)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Tanggal Order</label>
                        <p className="font-medium text-slate-700">{formatDate(order.date_order)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Source Document</label>
                        <p className="font-medium text-slate-700">{order.origin || "-"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="p-0">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Package className="w-5 h-5 text-primary" />
                      Order Lines
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4 font-semibold text-slate-600">Produk</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">Kuantitas</th>
                          <th className="px-6 py-4 font-semibold text-slate-600">Satuan</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">Harga Satuan</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {order.order_line_details && order.order_line_details.length > 0 ? (
                          order.order_line_details.map((line) => (
                            <tr key={line.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4 font-medium text-slate-800">{getName(line.product_id)}</td>
                              <td className="px-6 py-4 text-slate-800 text-right">{line.product_qty}</td>
                              <td className="px-6 py-4 text-slate-500">{getName(line.product_uom)}</td>
                              <td className="px-6 py-4 text-slate-800 text-right">Rp {line.price_unit.toLocaleString("id-ID")}</td>
                              <td className="px-6 py-4 text-slate-800 text-right font-bold">Rp {line.price_subtotal.toLocaleString("id-ID")}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-500">Tidak ada item terdaftar.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer / Total */}
                <div className="p-6 bg-slate-50/50 border-t border-slate-100">
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex justify-between w-full max-w-xs text-sm text-slate-500">
                      <span>Untaxed Amount:</span>
                      <span>Rp {order.amount_untaxed.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between w-full max-w-xs text-sm text-slate-500">
                      <span>Taxes:</span>
                      <span>Rp {order.amount_tax.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between w-full max-w-xs text-lg font-bold text-slate-800 border-t border-slate-200 pt-2">
                      <span>Total:</span>
                      <span className="text-primary">Rp {order.amount_total.toLocaleString("id-ID")}</span>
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
