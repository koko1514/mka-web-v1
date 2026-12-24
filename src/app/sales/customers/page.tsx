"use client";

import { useEffect, useState } from "react";
import { Users, ArrowLeft } from "lucide-react";
import Link from "next/link";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Customer } from "@/types/type";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sales/customers")
      .then((res) => res.json())
      .then((data) => {
        setCustomers(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Sales" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <Link
                href="/admin/dashboard?tab=Sales"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Sales
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-6 h-6 text-primary" />
                Manage Customers
              </h1>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-600">
                    Nama Perusahaan (PO)
                  </th>
                  <th className="px-6 py-4 font-semibold text-slate-600">
                    Email
                  </th>
                  <th className="px-6 py-4 font-semibold text-slate-600">
                    Telepon
                  </th>
                  <th className="px-6 py-4 font-semibold text-slate-600">
                    Kota
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8">
                      Memuat data Odoo...
                    </td>
                  </tr>
                ) : customers.length > 0 ? (
                  customers.map((cust) => (
                    <tr key={cust.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium">{cust.name}</td>
                      <td className="px-6 py-4">{cust.email || "-"}</td>
                      <td className="px-6 py-4">{cust.phone || "-"}</td>
                      <td className="px-6 py-4">{cust.city || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="text-center py-8">
                      Belum ada pelanggan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
