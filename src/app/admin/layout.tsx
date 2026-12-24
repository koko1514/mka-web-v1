"use client";

import AdminNotificationHandler from "@/components/dashboard/AdminNotificationHandler";
import { usePathname } from "next/navigation";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  return (
    <>
      {!isLoginPage && <AdminNotificationHandler />}
      {children}
    </>
  );
}
