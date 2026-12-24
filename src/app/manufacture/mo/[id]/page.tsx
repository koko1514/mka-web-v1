"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, Box, ClipboardList, User, Calendar, Tag, ShoppingCart, X, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { ManufacturingOrderDetail, StockMove } from "@/types/type";

interface VendorInfo {
  partner_id: [number, string];
  price: number;
}

interface ReplenishState {
  isOpen: boolean;
  product: StockMove | null;
  vendors: VendorInfo[];
  loadingVendors: boolean;
  selectedVendorId: string;
  qty: number;
  price: number;
}

export default function ManufacturingOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [order, setOrder] = useState<ManufacturingOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [replenish, setReplenish] = useState<ReplenishState>({
    isOpen: false,
    product: null,
    vendors: [],
    loadingVendors: false,
    selectedVendorId: "",
    qty: 0,
    price: 0,
  });

  const fetchOrderDetails = () => {
    setLoading(true);
    setError(null);
    fetch(`/api/manufacture/mo/${unwrappedParams.id}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Gagal mengambil data");
        }
        return res.json();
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

  const handleAction = async (action: "start" | "produce") => {
    const msg =
      action === "start"
        ? "Apakah Anda yakin ingin mengonfirmasi dan memulai produksi ini?"
        : "Apakah Anda yakin ingin memproses seluruh jumlah produksi dan menandainya sebagai selesai?";

    if (!confirm(msg)) return;

    setIsProcessing(true);
    try {
      const res = await fetch(
        `/api/manufacture/mo/${unwrappedParams.id}/${action}`,
        {
          method: "POST",
        },
      );
      const data = await res.json();

      if (res.ok) {
        alert(data.message || `Berhasil!`);
        fetchOrderDetails(); // Refresh UI
      } else {
        alert(`Gagal: ${data.error}`);
      }
    } catch (err) {
      console.error(err);
      alert(`Terjadi kesalahan saat memproses aksi.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const openReplenishModal = async (move: StockMove) => {
    const productId = Array.isArray(move.product_id) ? move.product_id[0] : move.product_id;
    setReplenish({
      ...replenish,
      isOpen: true,
      product: move,
      loadingVendors: true,
      qty: move.product_uom_qty - move.quantity,
      selectedVendorId: "",
    });

    try {
      const res = await fetch(`/api/inventory/products/${productId}/vendors`);
      const vendors = await res.json();
      setReplenish(prev => ({
        ...prev,
        vendors: Array.isArray(vendors) ? vendors : [],
        loadingVendors: false,
        selectedVendorId: vendors[0]?.partner_id[0]?.toString() || "",
        price: vendors[0]?.price || 0,
      }));
    } catch (err) {
      console.error(err);
      setReplenish(prev => ({ ...prev, loadingVendors: false }));
    }
  };

  const submitReplenish = async () => {
    if (!replenish.selectedVendorId) {
      alert("Pilih vendor terlebih dahulu.");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch("/api/purchase/replenish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partner_id: replenish.selectedVendorId,
          product_id: replenish.product ? (Array.isArray(replenish.product.product_id) ? replenish.product.product_id[0] : replenish.product.product_id) : null,
          qty: replenish.qty,
          price: replenish.price,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("PO Berhasil dibuat!");
        setReplenish({ ...replenish, isOpen: false });
        fetchOrderDetails();
      } else {
        alert("Gagal: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan.");
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "done":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
            Selesai (Done)
          </span>
        );
      case "progress":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-amber-100 text-amber-700 border border-amber-200">
            Sedang Diproses
          </span>
        );
      case "confirmed":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-blue-100 text-blue-700 border border-blue-200">
            Terkonfirmasi
          </span>
        );
      case "to_close":
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-purple-100 text-purple-700 border border-purple-200">
            Siap Ditutup
          </span>
        );
      default:
        return (
          <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-slate-100 text-slate-600 border border-slate-200">
            {state || "Draft"}
          </span>
        );
    }
  };

  const getName = (data: [number, string] | number | string | false) => {
    return Array.isArray(data) ? data[1] : data || "-";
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
        <DashboardSidebar active="Manufacture" setActive={() => {}} />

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
                <p className="text-slate-500 font-medium">Memuat Detail MO...</p>
              </div>
            ) : error || !order ? (
              <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-xl font-bold text-slate-700">
                  {error ? "Terjadi Kesalahan" : "Data Tidak Ditemukan"}
                </h2>
                <p className="text-slate-500 mt-2">
                  {error || "Perintah Kerja (MO) tidak tersedia."}
                </p>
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
                      <Box className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-black text-slate-800">
                        {order.name}
                      </h1>
                      <p className="text-slate-500 text-sm font-medium">
                        Manufacturing Order
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {(order.state === "draft" ||
                      order.state === "confirmed") && (
                      <button
                        onClick={() => handleAction("start")}
                        disabled={isProcessing}
                        className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 font-bold text-sm transition-colors disabled:opacity-50"
                      >
                        {isProcessing ? "Memproses..." : "Start Production"}
                      </button>
                    )}
                    <div className="ml-2">{getStatusBadge(order.state)}</div>
                  </div>
                </div>

                {/* Info Utama */}
                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-slate-100">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Produk yang Dirakit
                        </label>
                        <p className="font-bold text-slate-800">{getName(order.product_id)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <ClipboardList className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Jumlah Produksi
                        </label>
                        <p className="font-bold text-slate-800">
                          {order.product_qty} {getName(order.product_uom_id)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Jadwal Mulai
                        </label>
                        <p className="font-medium text-slate-700">{formatDate(order.date_start)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Target Selesai
                        </label>
                        <p className="font-medium text-slate-700">{formatDate(order.date_finished)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Penanggung Jawab
                        </label>
                        <p className="font-medium text-slate-700">{getName(order.user_id)}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                        <Tag className="w-4 h-4" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
                          Source Document
                        </label>
                        <p className="font-medium text-slate-700">{order.origin || "-"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bill of Materials (Components) */}
                <div className="p-0">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <ClipboardList className="w-5 h-5 text-primary" />
                      Komponen / Bahan Baku
                    </h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-6 py-4 font-semibold text-slate-600">Produk</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">Dibutuhkan</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-right">Digunakan</th>
                          <th className="px-6 py-4 font-semibold text-slate-600">Satuan</th>
                          <th className="px-6 py-4 font-semibold text-slate-600">Status</th>
                          <th className="px-6 py-4 font-semibold text-slate-600 text-center">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {order.move_raw_details && order.move_raw_details.length > 0 ? (
                          order.move_raw_details.map((move) => (
                            <tr key={move.id} className="hover:bg-slate-50">
                              <td className="px-6 py-4 font-medium text-slate-800">
                                {getName(move.product_id)}
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right font-medium">
                                {move.product_uom_qty}
                              </td>
                              <td className="px-6 py-4 text-slate-800 text-right font-bold">
                                {move.quantity}
                              </td>
                              <td className="px-6 py-4 text-slate-500">
                                {getName(move.product_uom)}
                              </td>
                              <td className="px-6 py-4">
                                {move.state === "assigned" ? (
                                  <span className="text-emerald-600 font-bold">Tersedia</span>
                                ) : move.state === "confirmed" ? (
                                  <span className="text-amber-600 font-bold">Menunggu</span>
                                ) : (
                                  <span className="text-slate-400">{move.state}</span>
                                )}
                              </td>
                              <td className="px-6 py-4">
                                {move.state !== "assigned" && (
                                  <button
                                    onClick={() => openReplenishModal(move)}
                                    title="Replenish (Order ke Vendor)"
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary hover:bg-primary hover:text-white rounded-lg text-[11px] font-black transition-all"
                                  >
                                    <ShoppingCart size={14} />
                                    REPLENISH
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="text-center py-8 text-slate-500">
                              Tidak ada komponen terdaftar.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Replenish Modal */}
      {replenish.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            onClick={() => !isProcessing && setReplenish({ ...replenish, isOpen: false })}
          />
          <div className="relative z-10 w-full max-w-lg bg-white p-6 md:p-8 rounded-3xl shadow-2xl animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReplenish({ ...replenish, isOpen: false })}
              className="absolute top-6 right-6 text-slate-400 hover:text-red-500 transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="flex items-center gap-3 mb-6">
               <div className="p-3 bg-primary/10 rounded-2xl">
                 <ShoppingCart className="w-6 h-6 text-primary" />
               </div>
               <div>
                 <h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Replenish Produk</h3>
                 <p className="text-slate-500 text-xs font-bold">{getName(replenish.product?.product_id ?? false)}</p>
               </div>
            </div>

            <div className="space-y-5">
              {/* Vendor Selection */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Pilih Vendor / Supplier</label>
                {replenish.loadingVendors ? (
                  <div className="flex items-center gap-2 text-slate-500 text-sm italic py-2">
                     <Loader2 className="w-4 h-4 animate-spin" /> Mencari vendor di Odoo...
                  </div>
                ) : replenish.vendors.length > 0 ? (
                  <select 
                   value={replenish.selectedVendorId}
                   onChange={(e) => {
                     const v = replenish.vendors.find(vend => vend.partner_id[0].toString() === e.target.value);
                     setReplenish({ ...replenish, selectedVendorId: e.target.value, price: v?.price || 0 });
                   }}
                   className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  >
                    {replenish.vendors.map((v) => (
                      <option key={v.partner_id[0]} value={v.partner_id[0]}>
                        {v.partner_id[1]} (Rp {v.price?.toLocaleString('id-ID')})
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-red-500 text-sm font-bold bg-red-50 p-3 rounded-xl border border-red-100 italic">
                    Tidak ada vendor terdaftar untuk produk ini di Odoo. Mohon cek master data produk.
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Kuantitas yang Dipesan</label>
                <input 
                  type="number"
                  value={replenish.qty}
                  onChange={(e) => setReplenish({ ...replenish, qty: parseFloat(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-black text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  onClick={() => setReplenish({ ...replenish, isOpen: false })}
                  disabled={isProcessing}
                  className="flex-1 px-6 py-3 border border-slate-200 text-slate-500 font-black rounded-xl hover:bg-slate-50 transition-all disabled:opacity-50"
                >
                  BATAL
                </button>
                <button
                  onClick={submitReplenish}
                  disabled={isProcessing || replenish.vendors.length === 0}
                  className="flex-1 px-6 py-3 bg-primary text-white font-black rounded-xl shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isProcessing && <Loader2 className="w-4 h-4 animate-spin" />}
                  GENERATE PO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
