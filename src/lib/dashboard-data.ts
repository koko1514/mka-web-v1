import {
  Package,
  Activity,
  Users,
  FileText,
  ShoppingCart,
  Receipt,
  Truck,
  Box,
  Wrench,
  ClipboardList,
  Briefcase,
  Clock,
  FileSpreadsheet,
  CreditCard,
  Landmark,
  PieChart,
} from "lucide-react";
import { FioriMenuCard } from "@/types/type";

export const fioriMenuData: Record<string, FioriMenuCard[]> = {
  Sales: [
    {
      title: "Manage Customers",
      desc: "Data Perusahaan Otobus (PO)",
      icon: Users,
      href: "/sales/customers",
    },
    {
      title: "Manage Quotations",
      desc: "Buat Penawaran Harga",
      icon: FileText,
      href: "/sales/quotations",
    },
    {
      title: "Sales Orders",
      desc: "Daftar SPK Aktif",
      icon: ShoppingCart,
      href: "/sales/orders",
    },
    {
      title: "Invoicing Status",
      desc: "Status Tagihan Klien",
      icon: Receipt,
      href: "/sales/invoices",
    },
  ],
  "Inventory Management": [
    {
      title: "Master Data Produk",
      desc: "Katalog Rangka, Plat, dll",
      icon: Box,
      href: "/inventory/products",
    },
    {
      title: "Inbound (Barang Masuk)",
      desc: "Penerimaan dari Supplier",
      icon: Truck,
      href: "/inventory/inbound",
    },
    {
      title: "Outbound (Barang Keluar)",
      desc: "Surat Jalan / Pengiriman",
      icon: Package,
      href: "/inventory/outbound",
    },
    {
      title: "Stock Valuation",
      desc: "Cek Stok Real-time",
      icon: Activity,
      href: "/inventory/stock",
    },
    {
      title: "Manage Purchase Orders",
      desc: "Kelola PO ke Supplier",
      icon: ShoppingCart,
      href: "/inventory/purchase",
    },
  ],
  Manufacture: [
    {
      title: "Bill of Materials",
      desc: "Resep Bodi Bus",
      icon: ClipboardList,
      href: "/manufacture/bom",
    },
    {
      title: "Manufacturing Orders",
      desc: "Perintah Kerja Produksi (MO)",
      icon: Wrench,
      href: "/manufacture/mo",
    },
    {
      title: "Work Centers",
      desc: "Stasiun Kerja (Las, Dempul, Cat)",
      icon: Activity,
      href: "/manufacture/workcenters",
    },
  ],
  Project: [
    {
      title: "Daftar Proyek",
      desc: "Pantau Progres Bus",
      icon: Briefcase,
      href: "/project/list",
    },
    {
      title: "Timesheets",
      desc: "Jam Kerja Teknisi",
      icon: Clock,
      href: "/project/timesheets",
    },
  ],
  Accounting: [
    {
      title: "Customer Invoices",
      desc: "Piutang Pelanggan",
      icon: FileSpreadsheet,
      href: "/accounting/invoices",
    },
    {
      title: "Vendor Bills",
      desc: "Hutang Supplier",
      icon: CreditCard,
      href: "/accounting/bills",
    },
    // {
    //   title: "Bank & Cash",
    //   desc: "Buku Kasir",
    //   icon: Landmark,
    //   href: "/accounting/bank",
    // },
    {
      title: "Financial Reports",
      desc: "Laporan Laba Rugi & Neraca",
      icon: PieChart,
      href: "/accounting/reports",
    },
  ],
};

export const PIE_COLORS = ["#0284c7", "#e2e8f0"];
