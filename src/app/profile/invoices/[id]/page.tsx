"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, Receipt, CheckCircle, Loader2, CreditCard } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { InvoiceDetail, InvoiceLineDetail } from "@/types/type";

export default function CustomerInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const fetchData = () => {
    setLoading(true);
    fetch(`/api/customer/invoices/${unwrappedParams.id}`)
      .then((res) => res.json())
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
    fetchData();
  }, [unwrappedParams.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col p-6">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="font-bold text-slate-500">Memuat detail tagihan...</p>
        </div>
      </div>
    );
  }

  if (!invoice || invoice.error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col p-6">
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <h2 className="text-2xl font-bold text-slate-700">Data tidak ditemukan</h2>
          <Link href="/profile?tab=invoice" className="text-primary hover:underline font-bold">Kembali ke Profil</Link>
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
              <Link href="/profile?tab=invoice" className="flex items-center text-sm text-primary font-bold hover:underline mb-4">
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Daftar Tagihan
              </Link>
              <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                <Receipt className="w-8 h-8 text-primary" />
                Tagihan {invoice.name}
              </h1>
            </div>
             {invoice.payment_state !== "paid" && (
                <button 
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-primary text-white px-8 py-3 rounded-2xl font-black text-lg shadow-xl shadow-primary/30 hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2"
                >
                    <CreditCard className="w-6 h-6" /> Bayar Sekarang
                </button>
            )}
          </div>

          <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden border border-slate-100">
            {/* Summary */}
            <div className="p-8 bg-slate-50/50 grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-slate-100">
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Tanggal Tagihan</p>
                <p className="font-bold text-slate-700">{invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString("id-ID", { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}</p>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Jatuh Tempo</p>
                <p className="font-bold text-red-500">{invoice.invoice_date_due ? new Date(invoice.invoice_date_due).toLocaleDateString("id-ID", { day: '2-digit', month: 'long', year: 'numeric' }) : '-'}</p>
              </div>
              <div className="md:text-right">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Status Pembayaran</p>
                <span className={`px-4 py-1.5 rounded-full font-black text-sm uppercase ${
                  invoice.payment_state === 'paid' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-200'
                }`}>
                  {invoice.payment_state === 'paid' ? 'LUNAS' : 'BELUM DIBAYAR'}
                </span>
              </div>
            </div>

            {/* Table */}
            <div className="p-8">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-100">
                    <th className="py-4 font-black text-slate-400 text-sm uppercase">Deskripsi Item</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-center">Jumlah</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-right">Harga Satuan</th>
                    <th className="py-4 font-black text-slate-400 text-sm uppercase text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {invoice.lines?.map((line: InvoiceLineDetail) => (
                    <tr key={line.id}>
                      <td className="py-6">
                        <p className="font-bold text-slate-800">{line.name}</p>
                      </td>
                      <td className="py-6 text-center font-bold">{line.quantity}</td>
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
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-2">Metode Pembayaran</p>
                  <p className="text-slate-300 text-sm leading-relaxed">
                    Pembayaran dapat dilakukan melalui transfer bank ke rekening resmi CV Mandiri Kerja Abadi. Silakan hubungi bagian keuangan kami untuk konfirmasi setelah melakukan pembayaran. Pastikan untuk menyertakan nomor tagihan {invoice.name} pada berita transfer.
                  </p>
                </div>
              </div>

              <div className="w-full md:w-auto min-w-[300px] space-y-3">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="text-sm font-bold uppercase tracking-wider">Jumlah Sebelum Pajak</span>
                  <span className="font-bold text-lg">Rp {invoice.amount_untaxed.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between items-center text-slate-400">
                  <span className="text-sm font-bold uppercase tracking-wider">Pajak (PPN)</span>
                  <span className="font-bold text-lg">Rp {invoice.amount_tax.toLocaleString('id-ID')}</span>
                </div>
                <div className="h-px bg-slate-700 my-4"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 text-xs font-black uppercase tracking-widest">Total Akhir</span>
                  <span className="text-4xl font-black text-primary">Rp {invoice.amount_total.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Payment Info Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            onClick={() => setShowPaymentModal(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white p-6 md:p-8 rounded-[2rem] shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-primary"></div>
            
            <button 
              onClick={() => setShowPaymentModal(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-red-500 transition-colors"
            >
              <CheckCircle className="w-6 h-6 rotate-45" />
            </button>
            
            <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-primary/10 rounded-2xl">
                    <CreditCard className="w-8 h-8 text-primary" />
                </div>
                <div>
                    <h3 className="text-2xl font-black text-slate-800">Informasi Pembayaran</h3>
                    <p className="text-slate-500 font-medium text-sm">Silakan lakukan transfer sesuai nominal berikut:</p>
                </div>
            </div>

            {/* Total Amount Card */}
            <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 mb-6 text-center">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Total yang Harus Dibayar</p>
                <p className="text-4xl font-black text-primary tracking-tighter">
                    Rp {invoice.amount_total.toLocaleString('id-ID')}
                </p>
            </div>

            <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 mb-6">
                <div className="space-y-4">
                    <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Nama Bank</span>
                        <span className="font-black text-slate-800 text-lg italic">Bank Mandiri</span>
                    </div>
                    <div className="flex justify-between items-center py-4 border-b border-slate-200">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Nomor Rekening</span>
                        <div className="text-right">
                            <span className="font-black text-primary text-2xl tracking-tighter">142-00-1234567-8</span>
                            <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">Mojokerto</p>
                        </div>
                    </div>
                    <div className="flex justify-between items-center pt-4">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Atas Nama</span>
                        <span className="font-black text-slate-800">CV MANDIRI KERJA ABADI</span>
                    </div>
                </div>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-8">
                <p className="text-xs text-amber-700 font-bold flex items-start gap-2 leading-relaxed">
                    <span className="mt-0.5">⚠️</span>
                    Pastikan Anda mencantumkan nomor tagihan <span className="font-black underline">{invoice.name}</span> pada berita transfer untuk mempercepat proses verifikasi oleh tim keuangan kami.
                </p>
            </div>

            <button 
                onClick={() => setShowPaymentModal(false)}
                className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-lg hover:bg-slate-800 transition-all active:scale-[0.98]"
            >
                Saya Sudah Mengerti
            </button>
            
            <p className="text-center text-slate-400 text-xs font-bold mt-6 uppercase tracking-widest">
                Konfirmasi Otomatis dalam 1x24 Jam
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
