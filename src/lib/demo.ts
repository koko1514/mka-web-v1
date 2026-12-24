// Mode demo: semua data bisa dilihat, tetapi tidak ada yang ditulis ke Odoo.
// Aktif otomatis di situs yang tayang. Atur NEXT_PUBLIC_DEMO_MODE untuk mengubahnya.
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE
  ? process.env.NEXT_PUBLIC_DEMO_MODE !== "false"
  : process.env.NODE_ENV === "production";

export const DEMO_MESSAGE =
  "Ini mode demo. Perubahan tidak disimpan ke Odoo.";
