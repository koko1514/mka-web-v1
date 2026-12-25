import Link from "next/link";
import { Fragment, useState, useEffect } from "react";
import { Users, Loader2, Search, Mail, Shield, Activity } from "lucide-react";
import { Input } from "@/components/Elements/Input";

interface OdooUser {
  id: number;
  name: string;
  login: string;
  state: string;
  share: boolean;
}

const UserManagement = () => {
  const [users, setUsers] = useState<OdooUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await fetch("/api/users", { cache: "no-store" });
        if (!res.ok) throw new Error("Gagal mengambil data user");
        const data = await res.json();
        setUsers(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.login.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50/50">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-slate-500 font-medium">Memuat data pengguna...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            Manajemen Pengguna Odoo
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Kelola akses dan lihat daftar pengguna sistem
          </p>
          <Link
            href="/admin/register"
            className="mt-2 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Tambah admin
          </Link>
        </div>
        
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Cari nama atau email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-10 bg-slate-50 border-slate-200 focus-visible:ring-primary rounded-xl"
          />
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-100 font-semibold tracking-wider">
            <tr>
              <th scope="col" className="px-6 py-4">Nama Pengguna</th>
              <th scope="col" className="px-6 py-4">Login / Email</th>
              <th scope="col" className="px-6 py-4">Tipe User</th>
              <th scope="col" className="px-6 py-4">Status</th>
              <th scope="col" className="px-6 py-4 text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <Fragment key={user.id}>
                <tr
                  className="hover:bg-slate-50/80 transition-colors group"
                >
                  <td className="px-6 py-4 font-medium text-slate-800 flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    {user.name}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail className="h-3 w-3 text-slate-400" />
                      {user.login}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${
                        user.share
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                    >
                      {user.share ? "Portal User" : "Internal User"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${
                        user.state === "active"
                          ? "bg-green-50 text-green-700 border-green-200"
                          : "bg-red-50 text-red-700 border-red-200"
                      }`}
                    >
                      <Activity className="h-3 w-3" />
                      {user.state === "active" ? "Aktif" : "Tidak Aktif"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      aria-label={`Lihat akses ${user.name}`}
                      aria-expanded={openId === user.id}
                      onClick={() => setOpenId(openId === user.id ? null : user.id)}
                      className="cursor-pointer text-slate-400 hover:text-primary transition-colors p-2 rounded-lg hover:bg-primary/10">
                      <Shield className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
                {openId === user.id && (
                  <tr className="bg-slate-50">
                    <td colSpan={5} className="px-6 py-4 text-slate-600">
                      {user.share
                        ? "Akses pelanggan: melihat penawaran, pesanan, progres pekerjaan, dan tagihan miliknya sendiri."
                        : "Akses staf: masuk ke dashboard admin. Modul yang bisa dibuka mengikuti perannya di Odoo."}
                    </td>
                  </tr>
                )}
                </Fragment>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  <Users className="h-12 w-12 mx-auto text-slate-300 mb-3" />
                  <p className="text-base font-medium text-slate-700">Tidak ada pengguna ditemukan</p>
                  <p className="text-sm mt-1">Coba gunakan kata kunci pencarian yang lain.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserManagement;
