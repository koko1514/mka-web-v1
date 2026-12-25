"use client";

import { Lato } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Layouts/Navbar";
import Footer from "@/components/Layouts/Footer";
import { usePathname } from "next/navigation";
import { Toaster } from "@/components/Fragments/Toaster";
import DemoBanner from "@/components/Elements/DemoBanner";
import { useDarkMode } from "@/hooks/use-dark-mode";

// Masukkan semua rute utama ERP Anda di sini
const disableNavFootPaths = [
  "/login",
  "/register",
  "/dashboard",
  "/sales",
  "/inventory",
  "/manufacture",
  "/project",
  "/accounting",
  "/admin",
  "/profile",
];

const SITE_DESCRIPTION =
  "Student project demo: a company website and ERP built with Next.js and Odoo 18. Sample data, changes are not saved.";

const latoFont = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { isDark } = useDarkMode();

  // Ambil rute tanpa query string (usePathname sudah melakukan ini, tapi kita pastikan)
  // Logika baru: Cek apakah URL saat ini sama dengan atau diawali dengan path di daftar (untuk slug/anaknya)
  const hideNavFoot = pathname ? disableNavFootPaths.some((path) =>
    pathname === path || pathname.startsWith(path + "/")
  ) : false;

  return (
    <html lang="en">
      <head>
        <title>ERP Web System for a Truck Body Manufacturer (Demo)</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content="ERP Web System for a Truck Body Manufacturer (Demo)"
        />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        <meta
          property="og:image"
          content="https://mka-web-v1.vercel.app/assets/preview.jpg"
        />
        <link rel="icon" href="/assets/LogoMKA.svg" />
      </head>
      <body
        className={`${latoFont.variable} bg-white antialiased ${isDark && !hideNavFoot ? "dark" : ""}`}
        suppressHydrationWarning
      >
        <Toaster />
        <DemoBanner />
        {/* Render Navbar & Footer hanya jika hideNavFoot bernilai false */}
        {!hideNavFoot && <Navbar />}
        {children}
        {!hideNavFoot && <Footer />}
      </body>
    </html>
  );
}
