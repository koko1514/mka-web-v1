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

const DemoLogin = () => {
  const router = useRouter();
  const [loading, setLoading] = useState<DemoAccount | null>(null);
  const [error, setError] = useState("");

  if (!isDemoMode) return null;

  const enter = async (as: DemoAccount) => {
    setLoading(as);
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
        router.push("/admin/dashboard");
      } else {
        localStorage.setItem("userName", data.name);
        localStorage.setItem("userRole", data.role);
        // Halaman profil memakai ini hanya sebagai tanda sudah login.
        localStorage.setItem("partnerId", "demo");
        router.push("/profile");
      }
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Demo sedang tidak bisa dibuka",
      );
      setLoading(null);
    }
  };

  return (
    <div className="mb-8 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm text-slate-600">
        Coba langsung tanpa email dan password.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          className="h-11 text-admin"
          disabled={loading !== null}
          onClick={() => enter("admin")}
        >
          {loading === "admin" ? "Membuka..." : "Coba sebagai admin"}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-11"
          disabled={loading !== null}
          onClick={() => enter("customer")}
        >
          {loading === "customer" ? "Membuka..." : "Coba sebagai pelanggan"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
};

export default DemoLogin;
