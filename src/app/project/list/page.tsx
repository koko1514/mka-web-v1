"use client";

import { useEffect, useState } from "react";
import { Briefcase, ArrowLeft, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { Project } from "@/types/type";

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/project/list")
      .then((res) => res.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      });
  }, []);

  const { query, setQuery, found } = useSearch(projects, (item) => [
    item.name,
    item.mo_name,
    item.partner_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        {/* Pastikan menu sidebar yang aktif adalah Project */}
        <DashboardSidebar active="Project" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          {/* Header Modul */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <Link
                href="/admin/dashboard?tab=Project"
                className="flex items-center text-sm text-primary hover:underline mb-2 w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Modul Project
              </Link>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-primary" />
                Daftar Proyek
              </h1>
            </div>
            {/* <button className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium">
              <Plus className="w-4 h-4" /> Buat Proyek Baru
            </button> */}
          </div>

          {/* Tabel Data */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama proyek..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nama Proyek
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Ref. MO
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Pelanggan (PO Bus)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Manajer Proyek
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tanggal Mulai
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        Memuat data proyek...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((project) => (
                      <tr 
                        key={project.id} 
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                        onClick={() => router.push(`/project/list/${project.id}`)}
                      >
                        <td className="px-6 py-4 font-bold text-slate-800 group-hover:text-primary">
                          {project.name}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-bold">
                            {project.mo_name}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 font-medium">
                          {project.partner_id || "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {project.user_id
                            ? Array.isArray(project.user_id)
                              ? project.user_id[1]
                              : project.user_id
                            : "Production Team"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {project.date_start
                            ? new Date(project.date_start).toLocaleDateString(
                                "id-ID",
                                { day: '2-digit', month: 'long', year: 'numeric' }
                              )
                            : "-"}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada proyek yang berjalan."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
