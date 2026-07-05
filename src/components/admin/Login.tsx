"use client";
import { useState, FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, LogIn, ArrowLeft, GraduationCap, Loader2, Sparkles } from "lucide-react";
import { useSite } from "@/store/site";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Login() {
  const navigate = useSite((s) => s.navigate);
  const setAdmin = useSite((s) => s.setAdmin);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = "Email wajib diisi";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Format email tidak valid";
    if (!password) e.password = "Password wajib diisi";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api<{ user: { id: string; name: string; email: string; role: string } }>(
        "/api/auth/login",
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        }
      );
      setAdmin(true, { name: res.user.name, role: res.user.role });
      toast.success(`Selamat datang, ${res.user.name}!`);
      navigate("admin");
    } catch (e: any) {
      toast.error(e.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail("admin@sd-harapanbangsa.sch.id");
    setPassword("admin123");
    setErrors({});
  };

  return (
    <div className="min-h-screen w-full bg-muted/30 grid lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 p-12 text-white">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-10 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 h-40 w-40 rounded-full bg-yellow-300/10 blur-2xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm p-1.5">
            <img
              src="/images/logo-sekolah.png"
              alt="Logo SD Harapan Bangsa"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-medium text-emerald-50/80">SD Negeri</p>
            <p className="text-xl font-bold leading-tight">Harapan Bangsa</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-yellow-300" />
            Portal Administrasi Sekolah
          </div>
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Selamat Datang di <br />
            Dashboard Admin
          </h1>
          <p className="max-w-md text-emerald-50/90 text-lg leading-relaxed">
            Kelola berita, pengumuman, data guru, prestasi, galeri, dan seluruh
            konten sekolah dalam satu tempat yang terintegrasi.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { n: "15+", l: "Modul" },
              { n: "100%", l: "Terintegrasi" },
              { n: "24/7", l: "Akses" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl bg-white/10 p-4 backdrop-blur-sm">
                <p className="text-2xl font-bold">{s.n}</p>
                <p className="text-xs text-emerald-50/80">{s.l}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-emerald-50/70">
          &copy; {new Date().getFullYear()} SD Negeri Harapan Bangsa. Portal Administrasi.
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 p-2 lg:hidden">
              <img
                src="/images/logo-sekolah.png"
                alt="Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <GraduationCap className="h-3.5 w-3.5" />
              Admin Panel
            </div>
            <h2 className="text-2xl font-bold tracking-tight">Masuk ke Akun Anda</h2>
            <p className="text-sm text-muted-foreground">
              Gunakan kredensial admin untuk mengakses dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@sd-harapanbangsa.sch.id"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9"
                  disabled={loading}
                />
              </div>
              {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-9"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                  aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive">{errors.password}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Memproses...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" /> Masuk
                </>
              )}
            </Button>
          </form>

          <div className="rounded-lg border border-dashed bg-muted/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-foreground">Akun Demo</p>
                <p className="text-xs text-muted-foreground">
                  Email: <span className="font-mono">admin@sd-harapanbangsa.sch.id</span>
                  <br />
                  Password: <span className="font-mono">admin123</span>
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fillDemo}
                disabled={loading}
              >
                Isi Otomatis
              </Button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("beranda")}
            className="inline-flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
          </button>
        </div>
      </div>
    </div>
  );
}
