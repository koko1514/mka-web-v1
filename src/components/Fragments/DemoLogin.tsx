"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Elements/Button";
import { isDemoMode } from "@/lib/demo";

type DemoAccount = "admin" | "customer";

const STORED_KEYS = [
  "adminName",
  "adminRole",
  "userName",
  "userRole",
  "userEmail",
  "userPhone",
  "userCompany",
  "partnerId",
];

type DemoLoginProps = {
  as: DemoAccount;
  redirectTo: string;
};

const DemoLogin = ({ as, redirectTo }: DemoLoginProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isDemoMode) return null;

  const enter = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/demo-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ as }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      STORED_KEYS.forEach((key) => localStorage.removeItem(key));
      localStorage.setItem("isLoggedIn", "true");
      if (as === "admin") {
        localStorage.setItem("adminName", data.name);
        localStorage.setItem("adminRole", data.role);
      } else {
        localStorage.setItem("userName", data.name);
        localStorage.setItem("userRole", data.role);
        // Halaman profil memakai ini hanya sebagai tanda sudah login.
        localStorage.setItem("partnerId", "demo");
      }
      router.push(redirectTo);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Demo sedang tidak bisa dibuka",
      );
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm text-slate-600">
        Coba langsung tanpa email dan password.
      </p>
      <Button
        type="button"
        className="h-11 w-full text-admin"
        disabled={loading}
        onClick={enter}
      >
        {loading
          ? "Membuka..."
          : as === "admin"
            ? "Masuk sebagai admin"
            : "Masuk sebagai pelanggan"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default DemoLogin;
