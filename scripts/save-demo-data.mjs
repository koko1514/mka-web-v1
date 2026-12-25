// Menyalin data Odoo ke src/data/odoo-demo.json untuk mode demo.
// Odoo harus menyala. Skrip ini hanya membaca, tidak mengubah data Odoo.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 3210;
const BASE = `http://127.0.0.1:${PORT}`;
const OUTPUT = "src/data/odoo-demo.json";
const folder = mkdtempSync(join(tmpdir(), "mka-demo-"));
const recordFile = join(folder, "calls.jsonl");
writeFileSync(recordFile, "");

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--turbopack", "-p", String(PORT), "-H", "127.0.0.1"],
  {
    env: { ...process.env, NEXT_PUBLIC_DEMO_MODE: "true", ODOO_RECORD_FILE: recordFile },
    stdio: ["ignore", "ignore", "inherit"],
  },
);

// Di Windows, Next.js menyisakan proses anak kalau hanya induknya yang dihentikan.
const stopServer = () =>
  process.platform === "win32"
    ? spawnSync("taskkill", ["/pid", String(server.pid), "/T", "/F"])
    : server.kill();

const waitForServer = async () => {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch(`${BASE}/api/users`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  throw new Error("Website tidak menyala");
};

const login = async (as) => {
  const response = await fetch(`${BASE}/api/auth/demo-login`, {
    method: "POST",
    body: JSON.stringify({ as }),
  });
  if (!response.ok) throw new Error(`Login ${as} gagal. Apakah Odoo menyala?`);
  return response.headers.get("set-cookie").split(";")[0];
};

const get = async (path, cookie) => {
  const response = await fetch(BASE + path, { headers: { cookie } });
  if (!response.ok) throw new Error(`${path} menjawab ${response.status}`);
  return response.json();
};

// Beberapa sekaligus, supaya cepat tanpa membebani Odoo.
const getAll = async (paths, cookie) => {
  const queue = [...paths];
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (queue.length) await get(queue.shift(), cookie);
    }),
  );
};

const ids = (rows) => rows.map((row) => row.id);

// Data pribadi dan data yang tidak dipakai tampilan tidak ikut disalin.
const clean = (value, aliases) => {
  if (typeof value === "string") return aliases.get(value) ?? value;
  if (Array.isArray(value)) return value.map((item) => clean(item, aliases));
  if (!value || typeof value !== "object") return value;
  const row = Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, clean(item, aliases)]),
  );
  for (const key of ["login", "email", "phone"]) if (key in row) row[key] = false;
  if (row.image_1024) row.image_1920 = false;
  return row;
};

try {
  await waitForServer();
  const admin = await login("admin");
  const customer = await login("customer");

  const LISTS = {
    products: "/api/products",
    stockProducts: "/api/inventory/products",
    invoices: "/api/accounting/invoices",
    bills: "/api/accounting/bills",
    salesInvoices: "/api/sales/invoices",
    orders: "/api/sales/orders",
    quotations: "/api/sales/quotations",
    mo: "/api/manufacture/mo",
    projects: "/api/project/list",
    purchases: "/api/purchase/orders",
  };
  const list = {};
  await Promise.all(
    Object.entries(LISTS).map(async ([name, path]) => {
      list[name] = await get(path, admin);
      if (!Array.isArray(list[name])) throw new Error(`${path} bukan daftar`);
    }),
  );
  const latest = await get("/api/products/latest", admin);
  const profile = await get("/api/customer/profile", customer);

  await getAll(
    [
      "/api/users",
      "/api/dashboard",
      "/api/accounting/bank",
      "/api/accounting/reports",
      "/api/inventory/inbound",
      "/api/inventory/outbound",
      "/api/inventory/stock",
      "/api/manufacture/bom",
      "/api/manufacture/scrap",
      "/api/manufacture/workcenters",
      "/api/project/tasks",
      "/api/project/timesheets",
      "/api/purchase/form-data",
      "/api/sales/customers",
      "/api/sales/form-data",
      "/api/sales/stats",
      ...new Set([...ids(list.products), ...ids(latest)].map((id) => `/api/products/${id}`)),
      ...new Set(
        [...ids(list.invoices), ...ids(list.bills), ...ids(list.salesInvoices)].map(
          (id) => `/api/accounting/invoices/${id}`,
        ),
      ),
      ...ids(list.orders).map((id) => `/api/sales/orders/${id}`),
      ...ids(list.quotations).map((id) => `/api/sales/quotations/${id}`),
      ...ids(list.projects).map((id) => `/api/project/list/${id}`),
      ...ids(list.purchases).map((id) => `/api/purchase/orders/${id}`),
    ],
    admin,
  );

  // Halaman produksi juga membuka daftar vendor tiap bahan baku.
  const materials = new Set();
  await Promise.all(
    ids(list.mo).map(async (id) => {
      const order = await get(`/api/manufacture/mo/${id}`, admin);
      order.move_raw_details.forEach((move) => materials.add(move.product_id[0]));
    }),
  );
  await getAll([...materials].map((id) => `/api/inventory/products/${id}/vendors`), admin);

  await getAll(
    [
      ...profile.quotations.map((row) => `/api/customer/quotations/${row.db_id}`),
      ...profile.salesOrders.map((row) => `/api/customer/orders/${row.db_id}`),
      ...profile.invoices.map((row) => `/api/customer/invoices/${row.db_id}`),
    ],
    customer,
  );

  // Nama orang di daftar pengguna disamarkan di semua data.
  const users = await get("/api/users", admin);
  const aliases = new Map(
    users
      .map((user) => user.name)
      .filter((name) => name !== "Administrator" && !/^(CV|PT)\b/i.test(name))
      .map((name, index) => [name, `Pengguna ${index + 1}`]),
  );

  const calls = Object.fromEntries(
    readFileSync(recordFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line))
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, result]) => [key, clean(result, aliases)]),
  );
  writeFileSync(OUTPUT, `${JSON.stringify({ calls })}\n`);
  console.log(`Selesai: ${Object.keys(calls).length} jawaban disimpan ke ${OUTPUT}`);
} finally {
  stopServer();
  rmSync(folder, { recursive: true, force: true });
}
