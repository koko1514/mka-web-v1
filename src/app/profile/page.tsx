"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FileText, ShoppingBag, Truck, Star, CheckCircle, MessageSquare, X, ArrowLeft, Receipt } from "lucide-react";
import { Button } from "@/components/Elements/Button";
import { Input } from "@/components/Elements/Input";
import { Label } from "@/components/Elements/Label";
import { useToast } from "@/hooks/use-toast";
import { Quotation, SalesOrder, CustomerProgress, Invoice } from "@/types/type";

const TABS = ["quotation", "so", "progress", "invoice"];

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState("quotation");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedSO, setSelectedSO] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [userName, setUserName] = useState("Memuat...");
  const [initials, setInitials] = useState("");

  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [progress, setProgress] = useState<CustomerProgress[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab && TABS.includes(tab)) setActiveTab(tab);

    const storedName = localStorage.getItem("userName");
    const partnerId = localStorage.getItem("partnerId");

    if (storedName) {
      setUserName(storedName);
      const nameParts = storedName.split(" ");
      let inits = nameParts[0]?.charAt(0).toUpperCase() || "";
      if (nameParts.length > 1) {
        inits += nameParts[nameParts.length - 1]?.charAt(0).toUpperCase() || "";
      }
      setInitials(inits || "C");
    } else {
      setUserName("Customer");
      setInitials("C");
    }

    if (partnerId) {
      fetch("/api/customer/profile", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setQuotations(data.quotations || []);
            setSalesOrders(data.salesOrders || []);
            setProgress(data.progress || []);
            setInvoices(data.invoices || []);
          }
        })
        .catch((err) => console.error("Gagal memuat profil:", err))
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleOpenReview = (soId: string) => {
    setSelectedSO(soId);
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    try {
      const res = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: selectedSO, rating, comment: reviewText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      toast({ title: `Penilaian untuk ${selectedSO} terkirim` });
      setReviewModalOpen(false);
      setReviewText("");
      setRating(5);
    } catch (error) {
      toast({
        title: "Penilaian tidak tersimpan",
        description: error instanceof Error ? error.message : undefined,
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-16 pb-20 font-lato">
      <div className="container mx-auto px-4 md:px-6 max-w-6xl">
        {/* Back Button */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-admin font-bold mb-6 transition-colors"
        >
          <ArrowLeft size={20} />
          <span>Kembali ke Beranda</span>
        </Link>

        {/* Header Profile */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 mb-8 flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 bg-primary/20 text-primary rounded-full flex items-center justify-center text-3xl font-black">
            {initials}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-black text-admin">{userName}</h1>
            <p className="text-slate-500 font-medium">Customer CV Mandiri Kerja Abadi</p>
            <p className="text-sm text-slate-400 mt-1">Bergabung sejak: 2026</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-4 mb-8 pb-2 scrollbar-hide">
          <button
            onClick={() => setActiveTab("quotation")}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
              activeTab === "quotation"
                ? "bg-admin text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <FileText size={18} />
            Penawaran (Quotation)
          </button>
          <button
            onClick={() => setActiveTab("so")}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
              activeTab === "so"
                ? "bg-admin text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <ShoppingBag size={18} />
            Pesanan (Sales Order)
          </button>
          <button
            onClick={() => setActiveTab("progress")}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
              activeTab === "progress"
                ? "bg-admin text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Truck size={18} />
            Progress Pekerjaan
          </button>
          <button
            onClick={() => setActiveTab("invoice")}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold whitespace-nowrap transition-all ${
              activeTab === "invoice"
                ? "bg-admin text-white shadow-md"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            <Receipt size={18} />
            Tagihan (Invoice)
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 min-h-[400px]">
          
          {/* TAB: QUOTATION */}
          {activeTab === "quotation" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-2xl font-black text-admin mb-6">Daftar Penawaran Anda</h2>
              {isLoading ? (
                <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-admin border-t-transparent rounded-full animate-spin"></div></div>
              ) : quotations.length === 0 ? (
                <p className="text-slate-500 text-center p-8 bg-slate-50 rounded-xl">Belum ada penawaran.</p>
              ) : (
                <div className="grid gap-4">
                  {quotations.map((q) => (
                    <Link 
                      key={q.id} 
                      href={`/profile/quotations/${q.db_id}`}
                      className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white border border-slate-100 rounded-3xl hover:border-primary/50 hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                    >
                      <div>
                        <p className="font-black text-xl text-slate-800 group-hover:text-primary transition-colors">{q.id}</p>
                        <p className="text-sm text-slate-500 font-medium mt-1">{q.vehicle} • {q.date}</p>
                      </div>
                      <div className="mt-4 md:mt-0 flex flex-col md:items-end gap-2">
                        <p className="font-black text-2xl text-slate-900">Rp {Number(q.total).toLocaleString('id-ID')}</p>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200">
                            {q.status}
                          </span>
                          <span className="text-xs font-bold text-primary group-hover:translate-x-1 transition-transform flex items-center">
                            Lihat Detail →
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: SALES ORDER */}
          {activeTab === "so" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-2xl font-black text-admin mb-6">Riwayat Pesanan Anda</h2>
              {isLoading ? (
                <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-admin border-t-transparent rounded-full animate-spin"></div></div>
              ) : salesOrders.length === 0 ? (
                <p className="text-slate-500 text-center p-8 bg-slate-50 rounded-xl">Belum ada pesanan.</p>
              ) : (
                <div className="grid gap-4">
                  {salesOrders.map((so) => (
                    <Link 
                      key={so.id} 
                      href={`/profile/orders/${so.db_id}`}
                      className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 border border-slate-100 rounded-xl hover:border-primary/50 transition-all hover:shadow-lg group"
                    >
                      <div>
                        <p className="font-black text-lg text-admin group-hover:text-primary transition-colors">{so.id}</p>
                        <p className="text-sm text-slate-500">{so.vehicle} • {so.date}</p>
                      </div>
                      <div className="mt-4 md:mt-0 flex flex-col md:items-end gap-2">
                        <p className="font-bold text-lg text-slate-900">Rp {Number(so.total).toLocaleString('id-ID')}</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                            so.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
                          }`}>
                            {so.status}
                          </span>
                          {so.status === "Completed" && (
                            <button 
                              onClick={(e) => {
                                e.preventDefault();
                                handleOpenReview(so.id);
                              }}
                              className="text-xs font-bold bg-secondary/20 text-admin hover:bg-secondary px-3 py-1 rounded-full flex items-center gap-1 transition-colors"
                            >
                              <Star size={12} /> Nilai Pesanan
                            </button>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: PROGRESS */}
          {activeTab === "progress" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-2xl font-black text-admin mb-6">Pantau Progress Pesanan</h2>
              {isLoading ? (
                <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-admin border-t-transparent rounded-full animate-spin"></div></div>
              ) : progress.length === 0 ? (
                <p className="text-slate-500 text-center p-8 bg-slate-50 rounded-xl">Belum ada progress pekerjaan.</p>
              ) : (
                <div className="grid gap-6">
                  {progress.map((prog, index) => (
                    <div key={`${prog.soId}-${index}`} className="p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-black text-lg text-admin">{prog.soId}</h3>
                          <p className="text-sm text-slate-500">{prog.vehicle}</p>
                        </div>
                        <span className="text-sm font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">
                          {prog.percentage}%
                        </span>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-200 rounded-full h-2.5 mb-4 overflow-hidden">
                        <div 
                          className="bg-primary h-2.5 rounded-full transition-all duration-1000" 
                          style={{ width: `${prog.percentage}%` }}
                        ></div>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <p className="font-medium text-slate-700 flex items-center gap-2">
                          {prog.percentage === 100 ? (
                            <CheckCircle size={16} className="text-emerald-500" />
                          ) : (
                            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          )}
                          Status: <span className="font-bold">{prog.stage}</span>
                        </p>
                        <p className="text-slate-400">Update terakhir: {prog.updateDate}</p>
                      </div>

                      {prog.percentage === 100 && (
                        <div className="mt-6 pt-4 border-t border-slate-200">
                          <Button 
                            onClick={() => handleOpenReview(prog.soId)}
                            className="w-full sm:w-auto flex items-center gap-2"
                          >
                            <MessageSquare size={16} /> Berikan Kritik & Saran
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: INVOICE */}
          {activeTab === "invoice" && (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-2xl font-black text-admin mb-6">Daftar Tagihan Anda</h2>
              {isLoading ? (
                <div className="flex justify-center p-8"><div className="w-8 h-8 border-4 border-admin border-t-transparent rounded-full animate-spin"></div></div>
              ) : invoices.length === 0 ? (
                <p className="text-slate-500 text-center p-8 bg-slate-50 rounded-xl">Belum ada tagihan.</p>
              ) : (
                <div className="grid gap-4">
                  {invoices.map((inv) => (
                    <Link 
                      key={inv.id} 
                      href={`/profile/invoices/${inv.db_id}`}
                      className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 border border-slate-100 rounded-xl hover:border-primary/50 transition-all hover:shadow-lg group"
                    >
                      <div>
                        <p className="font-black text-lg text-admin group-hover:text-primary transition-colors">{inv.id}</p>
                        <p className="text-sm text-slate-500 font-medium">Terkait: {inv.soId} • Tgl: {inv.date}</p>
                        <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-1">Jatuh Tempo: {inv.dueDate}</p>
                      </div>
                      <div className="mt-4 md:mt-0 flex flex-col md:items-end">
                        <p className="font-black text-xl text-slate-900">Rp {Number(inv.total).toLocaleString('id-ID')}</p>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full mt-2 w-fit border ${
                          inv.status === "Paid" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-red-100 text-red-700 border-red-200"
                        }`}>
                          {inv.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Review Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" 
            onClick={() => setReviewModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white p-6 md:p-8 rounded-[2rem] shadow-2xl animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-red-500 transition-colors"
            >
              <X size={24} />
            </button>
            
            <h3 className="text-2xl font-black text-admin mb-2">Penilaian Pesanan</h3>
            <p className="text-slate-500 mb-6 font-medium">Pesanan: {selectedSO}</p>

            <form onSubmit={handleSubmitReview} className="space-y-6">
              <div className="space-y-3">
                <Label className="font-bold text-admin">Seberapa puas Anda dengan hasil karoseri kami?</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star 
                        size={32} 
                        className={star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} 
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="review" className="font-bold text-admin">Kritik, Saran & Komentar</Label>
                <textarea
                  id="review"
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Ceritakan pengalaman Anda bekerja sama dengan MKA..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  required
                ></textarea>
              </div>

              <div className="flex gap-3 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setReviewModalOpen(false)}
                  className="flex-1 rounded-xl"
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  disabled={isSending}
                  className="flex-1 bg-admin text-white hover:bg-slate-800 rounded-xl"
                >
                  {isSending ? "Mengirim..." : "Kirim Penilaian"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
