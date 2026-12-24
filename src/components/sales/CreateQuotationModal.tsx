"use client";

import { useEffect, useState } from "react";
import { X, Save, Plus, Trash2, FileText, Loader2 } from "lucide-react";
import {
  Customer,
  OrderLine,
  Product,
  CreateOrderModalProps,
} from "@/types/type";

export default function CreateQuotationModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateOrderModalProps) {
  // State untuk form
  const [partnerId, setPartnerId] = useState("");
  const [lines, setLines] = useState<OrderLine[]>([
    { product_id: "", qty: "1" },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // State untuk menampung data Dropdown
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isFetchingData, setIsFetchingData] = useState(false);

  // Tarik data Master (Sama dengan SPK)
  useEffect(() => {
    if (isOpen) {
      setIsFetchingData(true);
      fetch("/api/sales/form-data", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (!data.error) {
            setCustomers(data.customers || []);
            setProducts(data.products || []);
          }
          setIsFetchingData(false);
        })
        .catch((err) => {
          console.error("Gagal menarik data Master:", err);
          setIsFetchingData(false);
        });
    }
  }, [isOpen]);

  const addLine = () => {
    setLines([...lines, { product_id: "", qty: "1" }]);
  };

  const removeLine = (index: number) => {
    const newLines = [...lines];
    newLines.splice(index, 1);
    setLines(newLines);
  };

  const updateLine = (index: number, field: keyof OrderLine, value: string) => {
    const newLines = [...lines];
    newLines[index] = { ...newLines[index], [field]: value };
    setLines(newLines);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/sales/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partner_id: partnerId,
          lines: lines,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert("Penawaran berhasil dibuat di Odoo!");
        onSuccess();
        resetForm();
        onClose();
      } else {
        alert(`Gagal: ${result.error}`);
      }
    } catch (error) {
      console.error("System Error:", error);
      alert("Terjadi kesalahan sistem.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setPartnerId("");
    setLines([{ product_id: "", qty: "1" }]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Buat Penawaran Baru (Quotation)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isFetchingData ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
              <p className="text-slate-500 font-medium">
                Menyiapkan data dari Odoo...
              </p>
            </div>
          ) : (
            <form
              id="create-quotation-form"
              onSubmit={handleSubmit}
              className="space-y-6"
            >
              {/* Dropdown Pelanggan */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">
                  Pilih Pelanggan (Customer)
                </label>
                <select
                  required
                  value={partnerId}
                  onChange={(e) => setPartnerId(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all bg-white text-sm"
                >
                  <option value="">-- Pilih Pelanggan --</option>
                  {customers.map((cust) => (
                    <option key={cust.id} value={cust.id}>
                      {cust.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Order Lines */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="text-sm font-bold text-slate-700">
                    Daftar Produk yang Ditawarkan
                  </label>
                  <button
                    type="button"
                    onClick={addLine}
                    className="text-xs text-primary font-bold hover:bg-primary/10 px-3 py-1.5 rounded-lg border border-primary/20 flex items-center transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Tambah Produk
                  </button>
                </div>

                <div className="space-y-3">
                  {lines.map((line, index) => (
                    <div
                      key={index}
                      className="flex gap-3 items-start p-4 bg-slate-50 rounded-xl border border-slate-100 group transition-all hover:border-slate-200"
                    >
                      <div className="flex-1">
                        <select
                          required
                          value={line.product_id}
                          onChange={(e) =>
                            updateLine(index, "product_id", e.target.value)
                          }
                          className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                        >
                          <option value="">-- Pilih Produk --</option>
                          {products.map((prod) => (
                            <option key={prod.id} value={prod.id}>
                              {prod.name} (Harga: Rp{" "}
                              {prod.list_price?.toLocaleString("id-ID")})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="w-24">
                        <input
                          type="number"
                          required
                          min="1"
                          value={line.qty}
                          onChange={(e) =>
                            updateLine(index, "qty", e.target.value)
                          }
                          placeholder="Qty"
                          className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary/20 outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(index)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-30"
                        disabled={lines.length === 1}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-white transition-all text-sm"
          >
            Batal
          </button>
          <button
            type="submit"
            form="create-quotation-form"
            disabled={isLoading || isFetchingData}
            className="flex-[2] bg-primary text-white py-2.5 rounded-xl font-bold hover:bg-primary/90 flex justify-center items-center gap-2 disabled:opacity-50 transition-all shadow-lg shadow-primary/20 text-sm"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Simpan Penawaran
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
