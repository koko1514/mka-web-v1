"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, FileText, CheckCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SalesOrderDetail, SalesOrderLineDetail } from "@/types/type";

export default function CustomerQuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [quotation, setQuotation] = useState<SalesOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchData = () => {
    setLoading(true);
    fetch(`/api/customer/quotations/${unwrappedParams.id}`)
      .then((res) => res.json())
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
    fetchData();
  }, [unwrappedParams.id]);

  const handleConfirm = async () => {
    if (!confirm("Apakah Anda setuju dengan penawaran ini? Setelah dikonfirmasi, penawaran akan diproses menjadi pesanan resmi.")) return;

    setIsProcessing(true);
    try {
      const res = await fetch(`/api/customer/quotations/${unwrappedParams.id}/confirm`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok) {
        alert("Terima kasih! Penawaran telah berhasil Anda konfirmasi.");
        router.push("/profile?tab=order"); // Redirect ke tab order
      } else {
        alert("Gagal konfirmasi: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan sistem.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col p-6">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="font-bold text-slate-500">Memuat detail penawaran...</p>
        </div>
      </div>
    );
  }

  if (!quotation || quotation.error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col p-6">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <h2 className="text-2xl font-bold text-slate-700">Data tidak ditemukan</h2>
          <Link href="/profile?tab=quotation" className="text-primary hover:underline font-bold">Kembali ke Profil</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8 flex justify-between items-end">
            <div>
              <Link href="/profile?tab=quotation" className="flex items-center text-sm text-primary font-bold hover:underline mb-4">
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Penawaran
              </Link>
              <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                <FileText className="w-8 h-8 text-primary" />
                Detail Penawaran {quotation.name}
              </h1>
            </div>
            {quotation.state === "sent" && (
              <button
                onClick={handleConfirm}
                disabled={isProcessing}
                className="bg-primary text-white px-8 py-3 rounded-2xl font-black text-lg shadow-xl shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-6 h-6" />}
                Setujui & Konfirmasi
              </button>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
            {/* Summary */}
            <div className="p-8 bg-slate-50/50 grid grid-cols-1 md:grid-cols-2 gap-8 border-b border-slate-100">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Tanggal Penawaran</p>
                <p className="text-lg font-bold text-slate-700">{quotation.date_order ? new Date(quotation.date_order as string).toLocaleDateString("id-ID", { day: '2-digit', month: 'long', year: 'numeric' }) : "-"}</p>
              </div>
              <div className="md:text-right">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Status Saat Ini</p>
                <span className="bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full font-black text-sm uppercase">Menunggu Konfirmasi Anda</span>
              </div>
            </div>

            {/* Table */}
            <div className="p-8">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-100">
                    <th className="py-4 font-black text-slate-400 text-sm uppercase">Produk / Karoseri</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-center">Qty</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-right">Harga Satuan</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {quotation.lines?.map((line: SalesOrderLineDetail) => (
                    <tr key={line.id}>
                      <td className="py-6">
                        <p className="font-bold text-slate-800">{Array.isArray(line.product_id) ? line.product_id[1] : "-"}</p>
                        <p className="text-sm text-slate-500 mt-1">{line.name}</p>
                      </td>
                      <td className="py-6 text-center font-bold">{line.product_uom_qty}</td>
                      <td className="py-6 text-right font-medium text-slate-600">Rp {line.price_unit.toLocaleString('id-ID')}</td>
                      <td className="py-6 text-right font-black text-slate-800 text-lg">Rp {line.price_subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Footer Total */}
            <div className="p-8 bg-slate-900 text-white flex flex-col md:flex-row justify-between items-end gap-6">
              <div className="hidden md:block flex-1">
                <div className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Informasi Tambahan</p>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Harga di atas sudah termasuk pajak sesuai dengan ketentuan perpajakan yang berlaku (PPN). Dengan mengonfirmasi penawaran ini, Anda menyetujui rincian unit dan spesifikasi yang tertera untuk segera diproses ke tahap produksi.
                  </p>
                </div>
              </div>

              <div className="w-full md:w-auto min-w-[300px] space-y-3">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="text-sm font-bold uppercase tracking-wider">Jumlah Sebelum Pajak</span>
                  <span className="font-bold text-lg">Rp {quotation.amount_untaxed.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span className="text-sm font-bold uppercase tracking-wider">Pajak (PPN)</span>
                  <span className="font-bold text-lg">Rp {quotation.amount_tax.toLocaleString('id-ID')}</span>
                </div>
                <div className="h-px bg-slate-700 my-4"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Total Akhir</span>
                  <span className="text-4xl font-black text-primary">Rp {quotation.amount_total.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
