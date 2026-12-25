"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import DemoLogin from "@/components/Fragments/DemoLogin";
import { isDemoMode } from "@/lib/demo";
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/Elements/Input";
import { Label } from "@/components/Elements/Label";
import { Loader2, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/Elements/Button";

const CustomerLoginContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const redirectTo =
    redirect && /^\/(?![/\\])/.test(redirect) ? redirect : "/";
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!email.trim()) newErrors.email = "Email wajib diisi";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email = "Format email tidak valid";
    if (!password.trim()) newErrors.password = "Password wajib diisi";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === process.env.NEXT_PUBLIC_PIN) {
      setShowPinModal(false);
      router.push("/admin/login");
    } else {
      setPinError(true);
      toast({
        title: "Akses Ditolak",
        description: "PIN keamanan tidak valid.",
        variant: "destructive",
      });
      setPinInput("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/auth/customer-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userName", data.userName);
        localStorage.setItem("userEmail", data.userEmail || "");
        localStorage.setItem("userPhone", data.userPhone || "");
        localStorage.setItem("userCompany", data.userCompany || "");
        localStorage.setItem("userRole", data.role);
        if (data.partnerId) {
          localStorage.setItem("partnerId", data.partnerId.toString());
        }
        
        toast({ title: "Login Berhasil!" });
        router.push(redirectTo);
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
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 bg-slate-950 font-lato overflow-hidden">
      {/* Background Fleet Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/customer-side-illustration.png"
          alt="MKA Fleet Background"
          fill
          className="object-cover opacity-60 scale-105"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/40 to-black/80 backdrop-blur-[2px]" />
      </div>

      {/* Centered Form Container */}
      <div className="relative z-10 w-full max-w-[480px] animate-in fade-in zoom-in duration-500">
        <div className="bg-white/95 backdrop-blur-2xl p-8 sm:p-12 rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] border border-white/20">
          {/* Logo & Header */}
          <div className="flex flex-col items-center gap-6 text-center mb-10">
            <div className="p-4 bg-white rounded-2xl shadow-xl border border-slate-100 transform -rotate-3">
              <Image
                src="/assets/LogoMKA.png"
                alt="MKA Logo"
                width={60}
                height={60}
                className="w-14 h-14 object-contain"
              />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-black text-admin tracking-tight leading-none uppercase">
                Login Pelanggan
              </h1>
              <p className="text-slate-500 font-medium text-sm">
                Masuk ke portal layanan karoseri terbaik MKA
              </p>
            </div>
          </div>

          {isDemoMode ? (
            <DemoLogin as="customer" redirectTo={redirectTo} />
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-admin font-black text-xs uppercase tracking-[0.2em] ml-1">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 rounded-[1.25rem] focus-visible:ring-primary h-14 px-5 text-lg font-medium"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 font-bold ml-1">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center px-1">
                    <Label htmlFor="password" className="text-admin font-black text-xs uppercase tracking-[0.2em]">
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() =>
                        toast({
                          title: "Lupa password?",
                          description: "Hubungi admin untuk mengatur ulang password Anda.",
                        })
                      }
                      className="text-xs text-primary font-black hover:underline tracking-tighter cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-50/50 border-slate-200 rounded-[1.25rem] focus-visible:ring-primary h-14 px-5 text-lg font-medium"
                  />
                  {errors.password && (
                    <p className="text-xs text-red-500 font-bold ml-1">{errors.password}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full h-14 bg-primary hover:bg-secondary text-admin font-black text-xl tracking-wide transition-all shadow-[0_10px_20px_-5px_rgba(0,229,160,0.4)] rounded-[1.25rem] mt-4 active:scale-[0.98]"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="h-7 w-7 animate-spin" />
                  ) : (
                    "LOGIN"
                  )}
                </Button>
              </form>
            </>
          )}

          <div className="mt-12 space-y-8">
            <p className="text-center text-sm font-medium text-slate-500">
              Belum terdaftar?{" "}
              <Link
                href="/register"
                className="font-black text-secondary hover:underline ml-1"
              >
                Buat Akun Gratis
              </Link>
            </p>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
              <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-slate-300 font-black tracking-[0.3em]">Administrative Access Only</span></div>
            </div>

            <button 
              onClick={() =>
                isDemoMode ? router.push("/admin/login") : setShowPinModal(true)
              }
              className="flex items-center justify-center gap-3 w-full py-4 rounded-[1.25rem] border-2 border-dashed border-slate-100 text-slate-400 hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-all group font-black text-xs uppercase tracking-widest cursor-pointer"
            >
              <ShieldAlert size={18} className="group-hover:animate-pulse" />
              Login as an Admin
            </button>
          </div>
        </div>
      </div>

      {/* PIN Verification Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300" 
            onClick={() => setShowPinModal(false)}
          />
          <div className="relative z-10 w-full max-w-[400px] bg-white/95 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl border border-white/20 animate-in zoom-in slide-in-from-bottom-4 duration-300">
            <div className="flex flex-col items-center text-center gap-4 mb-8">
              <div className="w-16 h-16 bg-admin/5 rounded-full flex items-center justify-center text-admin">
                <ShieldAlert size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-black text-admin uppercase tracking-tight">PIN Diminta</h3>
                <p className="text-slate-500 text-sm font-medium">Masukkan kode keamanan untuk akses ERP Portal</p>
              </div>
            </div>

            <form onSubmit={handlePinSubmit} className="space-y-6">
              <div className="space-y-2">
                <Input
                  autoFocus
                  type="password"
                  placeholder="••••"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  className={`text-center text-3xl tracking-[1em] h-16 bg-slate-50 border-2 rounded-2xl font-black ${
                    pinError ? "border-red-500 animate-shake" : "border-slate-100 focus-visible:ring-primary"
                  }`}
                />
                {pinError && (
                  <p className="text-xs text-red-500 font-bold text-center">PIN Salah. Silakan coba lagi.</p>
                )}
              </div>

              <div className="flex gap-3">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 h-12 rounded-xl font-bold text-slate-500"
                >
                  Batal
                </Button>
                <Button 
                  type="submit"
                  className="flex-1 h-12 bg-admin text-white hover:bg-slate-800 rounded-xl font-black uppercase tracking-widest shadow-lg shadow-admin/20"
                >
                  Verifikasi
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const CustomerLogin = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen w-full flex items-center justify-center bg-slate-950">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    }>
      <CustomerLoginContent />
    </Suspense>
  );
};

export default CustomerLogin;
