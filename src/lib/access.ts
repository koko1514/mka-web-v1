import type { Session, StaffRole } from "@/lib/session";

// Satu-satunya sumber aturan peran: dipakai middleware dan menu dashboard.
export const ROLE_MODULES: Record<StaffRole, string[]> = {
  "Super Admin": [
    "Sales",
    "Inventory Management",
    "Manufacture",
    "Project",
    "Accounting",
  ],
  "Sales Representative": ["Sales"],
  "Inventory Manager": ["Inventory Management"],
  "Production Head": ["Manufacture"],
  "Staff Admin": [],
};

const MODULE_PATHS: Record<string, { api: string[]; page: string }> = {
  Sales: { api: ["/api/sales"], page: "/sales" },
  "Inventory Management": {
    api: ["/api/inventory", "/api/purchase"],
    page: "/inventory",
  },
  Manufacture: { api: ["/api/manufacture"], page: "/manufacture" },
  Project: { api: ["/api/project"], page: "/project" },
  Accounting: { api: ["/api/accounting"], page: "/accounting" },
};

// Data ringkasan yang ditampilkan dashboard untuk semua staf.
const ANY_STAFF_READ = [
  "/api/dashboard",
  "/api/sales/stats",
  "/api/sales/orders",
  "/api/admin/notifications",
];

const PUBLIC_POST = [
  "/api/auth/admin-login",
  "/api/auth/customer-login",
  "/api/auth/demo-login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/contact",
];

const isUnder = (path: string, base: string) =>
  path === base || path.startsWith(`${base}/`);

export const isPublicApi = (path: string, method: string) => {
  if (method === "POST") return PUBLIC_POST.includes(path);
  if (method !== "GET" && method !== "HEAD") return false;
  return (
    path === "/api/products" ||
    path === "/api/products/latest" ||
    /^\/api\/products\/\d+$/.test(path)
  );
};

export const canUseApi = (session: Session, path: string, method: string) => {
  if (isUnder(path, "/api/customer")) return session.kind === "customer";
  if (session.kind !== "staff") return false;
  if (session.role === "Super Admin") return true;

  const isRead = method === "GET" || method === "HEAD";
  if (isRead && ANY_STAFF_READ.includes(path)) return true;

  // Halaman MO membaca vendor bahan baku dan membuat permintaan pembelian.
  if (session.role === "Production Head") {
    if (isRead && /^\/api\/inventory\/products\/\d+\/vendors$/.test(path)) {
      return true;
    }
    if (method === "POST" && path === "/api/purchase/replenish") return true;
  }

  return (ROLE_MODULES[session.role] ?? []).some((name) =>
    MODULE_PATHS[name].api.some((base) => isUnder(path, base)),
  );
};

export const canOpenPage = (session: Session | null, path: string) => {
  if (isUnder(path, "/profile")) return session?.kind === "customer";
  if (session?.kind !== "staff") return false;
  if (session.role === "Super Admin") return true;
  if (isUnder(path, "/admin/dashboard")) return true;
  return (ROLE_MODULES[session.role] ?? []).some((name) =>
    isUnder(path, MODULE_PATHS[name].page),
  );
};
