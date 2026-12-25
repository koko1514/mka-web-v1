"use client";

import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  ArrowLeft,
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
} from "lucide-react";
import Link from "next/link";
import { useSearch } from "@/hooks/use-search";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import { ProjectTask } from "@/types/type";

export default function TasksPage() {
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newTaskData, setNewTaskData] = useState({
    name: "",
    date_deadline: "",
    description: "",
    project_id: "",
  });
  const [isSavingNew, setIsSavingNew] = useState(false);
  const [projects, setProjects] = useState<
    Array<{ id: number | string; name: string }>
  >([]);

  useEffect(() => {
    // Tarik data Tasks
    fetch("/api/project/tasks", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setTasks(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Gagal menarik data tugas:", err);
        setLoading(false);
      });

    // Tarik data Dropdown Projects
    fetch("/api/project/form-data", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setProjects(data);
      })
      .catch((err) => console.error("Gagal menarik daftar proyek:", err));
  }, []);

  const handleDelete = async (id: number, name: string) => {
    // Munculkan pop-up konfirmasi standar bawaan browser
    const isConfirmed = window.confirm(
      `Apakah Anda yakin ingin menghapus tugas "${name}"?`,
    );

    if (isConfirmed) {
      try {
        // Tembak API DELETE yang baru kita buat
        const response = await fetch("/api/project/tasks", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: id }),
        });

        const result = await response.json();

        if (response.ok) {
          alert("Data berhasil dihapus!");
          // Refresh tabel secara otomatis dengan membuang data yang dihapus dari state
          setTasks(tasks.filter((task) => task.id !== id));
        } else {
          alert(`Gagal: ${result.error}`);
        }
      } catch {
        alert("Terjadi kesalahan jaringan.");
      }
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    setIsUpdating(true);

    try {
      const response = await fetch("/api/project/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingTask.id, name: editingTask.name }),
      });

      if (response.ok) {
        // Update tabel di layar secara instan tanpa perlu refresh halaman
        setTasks(
          tasks.map((t) =>
            t.id === editingTask.id ? { ...t, name: editingTask.name } : t,
          ),
        );
        setEditingTask(null); // Tutup modal
      } else {
        alert("Gagal memperbarui data.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskData.name.trim()) return;
    setIsSavingNew(true);

    try {
      const response = await fetch("/api/project/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Kirim seluruh isi state newTaskData
        body: JSON.stringify(newTaskData),
      });

      const result = await response.json();

      if (response.ok) {
        // Tembak alert dan refresh halaman otomatis agar data barunya utuh dari server
        alert("🎉 Tugas baru beserta detailnya berhasil disimpan ke Odoo!");
        window.location.reload();
      } else {
        alert(`Gagal: ${result.error}`);
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsSavingNew(false);
    }
  };

  const { query, setQuery, found } = useSearch(tasks, (item) => [
    item.name,
    item.project_id,
  ]);

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      <DashboardHeader />
      <div className="flex flex-1 overflow-hidden">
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
                <ClipboardCheck className="w-6 h-6 text-primary" />
                Task Management
              </h1>
            </div>
            <button
              onClick={() => setIsCreating(true)}
              className="bg-primary text-white px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" /> Tambah Tugas Baru
            </button>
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
                  placeholder="Cari nama tugas..."
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Nama Tugas
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Proyek (Bus)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Penugasan (Teknisi)
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tenggat Waktu
                    </th>
                    <th className="px-6 py-4 font-semibold text-slate-600">
                      Tahapan (Stage)
                    </th>
                    {/* Header Aksi dipindah ke paling Kanan */}
                    <th className="px-6 py-4 font-semibold text-slate-600 text-center">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      {/* colSpan diubah jadi 6 */}
                      <td
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        Memuat data tugas...
                      </td>
                    </tr>
                  ) : found.length > 0 ? (
                    found.map((task) => (
                      <tr key={task.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-bold text-slate-800">
                          {task.name}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {task.project_id
                            ? Array.isArray(task.project_id)
                              ? task.project_id[1]
                              : task.project_id
                            : "-"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {Array.isArray(task.user_ids) &&
                          task.user_ids.length > 0
                            ? `${task.user_ids.length} Orang Ditugaskan`
                            : "Belum Ditugaskan"}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {task.date_deadline
                            ? new Date(task.date_deadline).toLocaleDateString(
                                "id-ID",
                              )
                            : "Tanpa Tenggat"}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700">
                            {task.stage_id
                              ? Array.isArray(task.stage_id)
                                ? task.stage_id[1]
                                : task.stage_id
                              : "Baru"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center flex justify-center gap-2">
                          {/* Tombol Edit */}
                          <button
                            onClick={() =>
                              setEditingTask({ id: task.id, name: task.name })
                            }
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Tugas"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          {/* Tombol Hapus (Yang lama) */}
                          <button
                            onClick={() => handleDelete(task.id, task.name)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Hapus Tugas"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      {/* colSpan diubah jadi 6 */}
                      <td
                        colSpan={6}
                        className="text-center py-8 text-slate-500"
                      >
                        {query ? "Tidak ada data yang cocok." : "Belum ada tugas yang dibuat."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          {/* === FIORI CARD MODAL FOR UPDATE === */}
          {editingTask && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              {/* Desain Fiori Object Card */}
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col border border-slate-200 transform transition-all">
                {/* Header Card (Fiori Style) */}
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">
                      Edit Task Details
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      ID Ref: {editingTask.id}
                    </p>
                  </div>
                  <button
                    onClick={() => setEditingTask(null)}
                    className="text-slate-400 hover:text-slate-600 bg-white hover:bg-slate-100 p-1.5 rounded-md border border-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Content Card */}
                <form onSubmit={handleUpdate}>
                  <div className="p-6">
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      Task Name (Nama Tugas)
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={editingTask.name}
                      onChange={(e) =>
                        setEditingTask({ ...editingTask, name: e.target.value })
                      }
                      className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>

                  {/* Footer Card (Action Buttons) */}
                  <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setEditingTask(null)}
                      className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUpdating}
                      className="px-6 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                    >
                      {isUpdating ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
          {/* === FIORI CARD MODAL FOR CREATE (UPGRADED) === */}
          {isCreating && (
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col border border-slate-200 transform transition-all animate-in fade-in zoom-in-95 duration-200">
                <div className="bg-primary/5 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-primary text-lg">
                      Create New Task
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Lengkapi detail penugasan di bawah ini
                    </p>
                  </div>
                  <button
                    onClick={() => setIsCreating(false)}
                    className="text-slate-400 hover:text-slate-600 bg-white hover:bg-slate-100 p-1.5 rounded-md border border-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleCreate}>
                  <div className="p-6 space-y-4">
                    {/* Baris 1: Judul Tugas (Full Width) */}
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Task Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        autoFocus
                        placeholder="Contoh: Desain Dashboard..."
                        value={newTaskData.name}
                        onChange={(e) =>
                          setNewTaskData({
                            ...newTaskData,
                            name: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none text-sm"
                      />
                    </div>

                    {/* Baris 2: Project ID & Deadline (Grid 2 Kolom) */}
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Project (Proyek)
                      </label>
                      <select
                        value={newTaskData.project_id}
                        onChange={(e) =>
                          setNewTaskData({
                            ...newTaskData,
                            project_id: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none text-sm bg-white"
                      >
                        <option value="">-- Pilih Proyek (Opsional) --</option>
                        {projects.map((proj) => (
                          <option key={proj.id} value={proj.id}>
                            {proj.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Deadline
                      </label>
                      <input
                        type="date"
                        value={newTaskData.date_deadline}
                        onChange={(e) =>
                          setNewTaskData({
                            ...newTaskData,
                            date_deadline: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none text-sm text-slate-700"
                      />
                    </div>

                    {/* Baris 3: Description */}
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        placeholder="Tambahkan detail mengenai tugas ini..."
                        value={newTaskData.description}
                        onChange={(e) =>
                          setNewTaskData({
                            ...newTaskData,
                            description: e.target.value,
                          })
                        }
                        className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none text-sm resize-none"
                      ></textarea>
                    </div>
                  </div>

                  <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingNew || !newTaskData.name.trim()}
                      className="px-6 py-2 text-sm font-bold text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm disabled:opacity-50 transition-colors"
                    >
                      {isSavingNew ? "Creating..." : "Save Task"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
