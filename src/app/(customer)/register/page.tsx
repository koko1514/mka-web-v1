"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Input } from "@/components/Elements/Input";
import { Label } from "@/components/Elements/Label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/Elements/Button";

const CustomerRegister = () => {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>(
    {},
  );

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = "Nama lengkap wajib diisi";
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
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal registrasi");
      }

      toast({ 
        title: "Registrasi Berhasil!", 
        description: "Akun Anda telah dibuat. Silakan login." 
      });
      router.push("/login");
    } catch (error) {
      console.error("Register error:", error);
      const errorMessage = error instanceof Error ? error.message : "Gagal registrasi";
      toast({
        title: "Error",
        description: errorMessage,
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
            <div className="p-4 bg-white rounded-2xl shadow-xl border border-slate-100 transform rotate-3">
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
                Daftar Pelanggan
              </h1>
              <p className="text-slate-500 font-medium text-sm">
                Bergabunglah bersama ribuan mitra MKA lainnya
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-admin font-black text-xs uppercase tracking-[0.2em] ml-1">
                Full Name
              </Label>
              <Input
                id="name"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-slate-50/50 border-slate-200 rounded-[1.25rem] focus-visible:ring-primary h-14 px-5 text-lg font-medium"
              />
              {errors.name && (
                <p className="text-xs text-red-500 font-bold ml-1">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-admin font-black text-xs uppercase tracking-[0.2em] ml-1">
                Email Address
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
              <Label htmlFor="password" title="Minimal 6 karakter" className="text-admin font-black text-xs uppercase tracking-[0.2em] ml-1">
                Create Password
              </Label>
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
                "CREATE ACCOUNT"
              )}
            </Button>
          </form>

          <p className="text-center text-sm font-medium text-slate-500 mt-10">
            Sudah terdaftar?{" "}
            <Link
              href="/login"
              className="font-black text-secondary hover:underline ml-1"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;
