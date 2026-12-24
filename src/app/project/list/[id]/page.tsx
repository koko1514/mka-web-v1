"use client";

import { useEffect, useState, use } from "react";
import { ArrowLeft, Briefcase, Calendar, User, CheckCircle2, Play, Check, Loader2, Package } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { ProjectDetail, ProjectWorkOrder } from "@/types/type";

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const unwrappedParams = use(params);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const fetchProjectDetails = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/project/list/${unwrappedParams.id}`);
      const data = await res.json();
      setProject(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [unwrappedParams.id]);

  const handleTaskAction = async (woId: number, action: "start" | "done") => {
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/project/workorder/${woId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchProjectDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleProduceAll = async () => {
    if (!confirm("Apakah Anda yakin ingin menyelesaikan seluruh proses produksi proyek ini?")) return;
    
    setIsActionLoading(true);
    try {
      const res = await fetch(`/api/project/list/${unwrappedParams.id}/produce`, {
        method: "POST",
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProjectDetails();
      } else {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsActionLoading(false);
    }
  };

  const getStatusColor = (state: string) => {
    switch (state) {
      case "ready": return "bg-blue-100 text-blue-700 border-blue-200";
      case "progress": return "bg-amber-100 text-amber-700 border-amber-200";
      case "done": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "cancel": return "bg-rose-100 text-rose-700 border-rose-200";
      default: return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
        <DashboardSidebar active="Project" setActive={() => {}} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-5xl mx-auto">
            {/* Navigasi */}
            <div className="mb-6">
              <button
                onClick={() => router.back()}
                className="flex items-center text-sm text-primary hover:underline w-fit"
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Kembali ke Daftar
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-slate-200 shadow-sm">
                <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
                <p className="text-slate-500 font-medium">Memuat Detail Proyek...</p>
              </div>
            ) : project ? (
              <div className="space-y-6">
                {/* Header Card */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-xl">
                        <Briefcase className="w-8 h-8 text-primary" />
                      </div>
                      <div>
                        <h1 className="text-2xl font-bold text-slate-800">{project.name}</h1>
                        <p className="text-slate-500 font-medium flex items-center gap-2">
                          <span className="font-bold text-primary">{project.mo_name}</span>
                          • {project.customer_name}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border ${getStatusColor(project.state)}`}>
                            {project.state}
                        </span>
                    </div>
                  </div>
                </div>

                {/* Task Management / Work Orders */}
                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                      Task Management (Work Orders)
                    </h2>
                    {project.state !== 'done' && project.state !== 'cancel' && (
                        <button
                            onClick={handleProduceAll}
                            disabled={isActionLoading || !project.work_orders?.every((wo: ProjectWorkOrder) => wo.state === 'done')}
                            title={!project.work_orders?.every((wo: ProjectWorkOrder) => wo.state === 'done') ? "Selesaikan semua tugas terlebih dahulu" : ""}
                            className={`px-4 py-2 text-white rounded-lg text-xs font-bold transition-all shadow-lg flex items-center gap-2 ${
                                project.work_orders?.every((wo: ProjectWorkOrder) => wo.state === 'done') 
                                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200' 
                                : 'bg-slate-300 cursor-not-allowed shadow-none'
                            }`}
                        >
                            {isActionLoading ? <Loader2 size={14} className="animate-spin" /> : <Package size={14} />}
                            PRODUCE ALL / SELESAIKAN PROYEK
                        </button>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="space-y-4">
                      {project.work_orders && project.work_orders.length > 0 ? (
                        project.work_orders.map((wo: ProjectWorkOrder, index: number) => (
                          <div 
                            key={wo.id}
                            className={`p-5 rounded-xl border transition-all ${
                                wo.state === 'done' ? 'bg-emerald-50/30 border-emerald-100' : 
                                wo.state === 'progress' ? 'bg-amber-50/30 border-amber-100 ring-1 ring-amber-200' : 
                                'bg-white border-slate-200'
                            }`}
                          >
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                              <div className="flex items-start gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${
                                    wo.state === 'done' ? 'bg-emerald-100 text-emerald-600' : 
                                    wo.state === 'progress' ? 'bg-amber-100 text-amber-600 animate-pulse' : 
                                    'bg-slate-100 text-slate-400'
                                }`}>
                                  {index + 1}
                                </div>
                                <div>
                                  <h3 className="font-bold text-slate-800">{wo.name}</h3>
                                  <p className="text-xs text-slate-500 font-medium">
                                    Work Center: <span className="text-slate-700 font-bold">{Array.isArray(wo.workcenter_id) ? wo.workcenter_id[1] : wo.workcenter_id}</span>
                                  </p>
                                  <div className="mt-2 flex items-center gap-3">
                                      <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${getStatusColor(wo.state)}`}>
                                          {wo.state}
                                      </span>
                                      <span className="text-xs text-slate-400 font-medium">
                                          Target: {wo.duration_expected} m • Real: {wo.duration} m
                                      </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 w-full md:w-auto">
                                {wo.state === 'ready' || wo.state === 'pending' ? (
                                    <button
                                        onClick={() => handleTaskAction(wo.id, 'start')}
                                        disabled={isActionLoading}
                                        className="flex-1 md:flex-none px-4 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90 flex items-center justify-center gap-2"
                                    >
                                        <Play size={14} /> START TASK
                                    </button>
                                ) : wo.state === 'progress' ? (
                                    <button
                                        onClick={() => handleTaskAction(wo.id, 'done')}
                                        disabled={isActionLoading}
                                        className="flex-1 md:flex-none px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 flex items-center justify-center gap-2"
                                    >
                                        <Check size={14} /> MARK AS DONE
                                    </button>
                                ) : wo.state === 'done' ? (
                                    <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs bg-emerald-100 px-3 py-1.5 rounded-lg border border-emerald-200">
                                        <CheckCircle2 size={14} /> COMPLETED
                                    </div>
                                ) : null}
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl">
                          <p className="text-slate-400 font-medium">Tidak ada Work Orders untuk proyek ini.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Detail Proyek Lainnya */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Package className="w-4 h-4 text-primary" /> Informasi Produk
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400 font-medium">Nama Produk:</span>
                                <span className="text-slate-700 font-bold text-right">{project.product_name}</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-slate-400 font-medium">Customer:</span>
                                <span className="text-slate-700 font-bold text-right">{project.customer_name}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-primary" /> Jadwal & Progress
                        </h3>
                        <div className="space-y-4">
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div 
                                    className="bg-primary h-full transition-all duration-500"
                                    style={{ width: `${project.work_orders?.length ? (project.work_orders.filter((w: ProjectWorkOrder) => w.state === 'done').length / project.work_orders.length) * 100 : 0}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between items-center text-xs font-black text-slate-400 uppercase tracking-widest">
                                <span>Progress Produksi</span>
                                <span className="text-primary">
                                    {project.work_orders?.length ? Math.round((project.work_orders.filter((w: ProjectWorkOrder) => w.state === 'done').length / project.work_orders.length) * 100) : 0}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
              </div>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
}
