// Mode demo: website memakai salinan data Odoo dan tidak menulis apa pun ke Odoo.
// Aktif otomatis di situs yang tayang. Atur NEXT_PUBLIC_DEMO_MODE untuk mengubahnya.
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE
  ? process.env.NEXT_PUBLIC_DEMO_MODE !== "false"
  : process.env.NODE_ENV === "production";

export const DEMO_MESSAGE =
  "Mode demo dengan data contoh dari Odoo 18. Perubahan tidak disimpan.";
