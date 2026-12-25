"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Input } from "@/components/Elements/Input";
import { Label } from "@/components/Elements/Label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/Elements/Button";
import AuthSidePanel from "@/components/Fragments/AuthSidePanel";
import DemoLogin from "@/components/Fragments/DemoLogin";
import { isDemoMode } from "@/lib/demo";

const Login = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = "Email wajib diisi";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Format email tidak valid";
    if (!password.trim()) newErrors.password = "Password wajib diisi";
    else if (password.length < 6)
      newErrors.password = "Password minimal 6 karakter";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("adminName", data.adminName);
        localStorage.setItem("adminRole", data.role);
        toast({ title: "Login Berhasil!" });
        router.push("/admin/dashboard");
      } else {
        setErrors({
          email: "Periksa kembali email Anda",
          password: "Password tidak sesuai",
        });
        toast({
          title: "Login Gagal",
          description: data.error || "Akun tidak ditemukan atau password salah",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Login error:", error);
      toast({
        title: "Error",
        description: "Terjadi kesalahan pada server",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <AuthSidePanel />

      {/* Form Section */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <Image
              src="/assets/LogoMKA.png"
              alt="Logo CV Mandiri Kerja Abadi"
              width={40}
              height={40}
              className="w-10 h-10 object-contain"
            />
            <span className="text-xl font-semibold text-foreground">
              CV Mandiri Kerja Abadi
            </span>
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Masuk ke akun Anda
            </h1>
            <p className="mt-2 text-muted-foreground">
              {isDemoMode
                ? "Di demo ini Anda bisa langsung masuk."
                : "Masukkan email dan password untuk melanjutkan."}
            </p>
          </div>

          {isDemoMode ? (
            <DemoLogin as="admin" redirectTo="/admin/dashboard" />
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-slate-700 font-semibold">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@perusahaan.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`bg-slate-50 border-gray-300 focus-visible:ring-primary ${errors.email ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="password"
                    className="text-slate-700 font-semibold"
                  >
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`bg-white border-gray-300 focus-visible:ring-primary ${errors.password ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                  />
                  {errors.password && (
                    <p className="text-sm text-red-500">{errors.password}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full h-11 bg-primary hover:bg-secondary text-white font-medium"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default Login;
