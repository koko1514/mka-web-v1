import Odoo from "odoo-xmlrpc";
import { DEMO_MESSAGE, isDemoMode } from "@/lib/demo";

const READ_METHODS = [
  "read",
  "read_group",
  "search",
  "search_count",
  "search_read",
];

const odoo = new Odoo({
  url: process.env.ODOO_URL,
  port: parseInt(process.env.ODOO_PORT),
  db: process.env.ODOO_DB,
  username: process.env.ODOO_USERNAME,
  password: process.env.ODOO_PASSWORD,
});

let connection = null;

// Login ke Odoo cukup sekali, lalu sambungannya dipakai ulang.
export const connectOdoo = () => {
  connection ??= new Promise((resolve, reject) => {
    odoo.connect(function (err) {
      if (err) {
        connection = null;
        console.error("Gagal konek ke Odoo:", err);
        return reject(err);
      }
      resolve(odoo);
    });
  });
  return connection;
};

export const executeOdoo = async (model, method, params) => {
  if (isDemoMode && !READ_METHODS.includes(method)) {
    throw new Error(DEMO_MESSAGE);
  }
  const odooInstance = await connectOdoo();
  return new Promise((resolve, reject) => {
    odooInstance.execute_kw(model, method, params, function (err, value) {
      if (err) {
        // Khusus Odoo 18: abaikan error marshal None karena biasanya aksi sudah berhasil dijalankan di server
        if (err.message && err.message.includes("cannot marshal None")) {
          console.warn(`Aksi ${method} pada ${model} mungkin berhasil meskipun ada error marshal None.`);
          return resolve(true);
        }
        console.error(`Gagal mengeksekusi ${method} pada ${model}:`, err);
        return reject(err);
      }
      resolve(value);
    });
  });
};
