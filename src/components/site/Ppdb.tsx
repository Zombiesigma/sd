"use client";

import { useSite } from "@/store/site";
import { Container } from "@/components/site/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Phone,
  Mail,
  CheckCircle2,
  Sparkles,
  GraduationCap,
  Trophy,
  Users,
  Heart,
  BookOpen,
  ShieldCheck,
  Clock,
  CalendarDays,
  FileText,
  UserCheck,
  ClipboardList,
  Award,
  MapPin,
} from "lucide-react";

const BENEFITS = [
  {
    icon: Award,
    title: "Akreditasi A (Unggul)",
    desc: "Sekolah berstandar nasional dengan kualitas pendidikan terjamin.",
  },
  {
    icon: Users,
    title: "Guru Profesional",
    desc: "Tim pendidik bersertifikasi dan berpengalaman di bidangnya.",
  },
  {
    icon: BookOpen,
    title: "Kurikulum Merdeka",
    desc: "Pembelajaran berbasis proyek yang menyenangkan dan kontekstual.",
  },
  {
    icon: Trophy,
    title: "Banyak Prestasi",
    desc: "Ratusan prestasi akademik & non-akademik di berbagai tingkat.",
  },
  {
    icon: ShieldCheck,
    title: "Lingkungan Aman",
    desc: "Sekolah aman, nyaman, dan ramah anak dengan fasilitas lengkap.",
  },
  {
    icon: Heart,
    title: "Mendidik dengan Hati",
    desc: "Pendekatan humanis yang menanamkan karakter dan akhlak mulia.",
  },
];

const PERSYARATAN = [
  "Fotokopi Kartu Keluarga (KK) — 2 lembar",
  "Fotokopi Akta Kelahiran — 2 lembar",
  "Pas foto berwarna ukuran 3×4 — 4 lembar",
  "Fotokopi rapor semester terakhir (jika ada)",
  "Fotokopi KTP orang tua/wali — 1 lembar",
  "Mengisi formulir pendaftaran (online/offline)",
];

const TAHAPAN = [
  {
    icon: ClipboardList,
    title: "Pendaftaran",
    desc: "Lengkapi formulir pendaftaran secara online atau datang langsung ke sekolah.",
  },
  {
    icon: FileText,
    title: "Verifikasi Berkas",
    desc: "Panitia memverifikasi kelengkapan berkas yang telah dikumpulkan.",
  },
  {
    icon: UserCheck,
    title: "Wawancara & Tes",
    desc: "Wawancara orang tua dan tes diagnostik sederhana untuk siswa.",
  },
  {
    icon: CheckCircle2,
    title: "Pengumuman",
    desc: "Pengumuman hasil seleksi melalui website dan pengumuman resmi sekolah.",
  },
  {
    icon: GraduationCap,
    title: "Daftar Ulang",
    desc: "Penerima melakukan daftar ulang dan mendapatkan seragam sekolah.",
  },
];

const JADWAL = [
  { tahap: "Pendaftaran Online", tanggal: "1 Juni - 30 Juni 2025" },
  { tahap: "Verifikasi Berkas", tanggal: "1 - 5 Juli 2025" },
  { tahap: "Wawancara & Tes", tanggal: "7 - 10 Juli 2025" },
  { tahap: "Pengumuman", tanggal: "15 Juli 2025" },
  { tahap: "Daftar Ulang", tanggal: "16 - 20 Juli 2025" },
  { tahap: "Masuk Sekolah", tanggal: "21 Juli 2025" },
];

export default function Ppdb() {
  const navigate = useSite((s) => s.navigate);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground">
        <div className="absolute inset-0 opacity-20">
          <img
            src="/images/hero-school.png"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/60" />
        <Container className="relative py-16 sm:py-24 lg:py-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <Badge className="mb-5 bg-amber-400 text-slate-900 border-transparent">
              <Sparkles className="h-3 w-3" />
              Tahun Ajaran 2025/2026
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
              Penerimaan Peserta Didik Baru
            </h1>
            <p className="mt-4 text-lg sm:text-xl text-primary-foreground/90 max-w-2xl">
              Wujudkan masa depan cerah anak Anda bersama SD Negeri Harapan
              Bangsa. Daftar sekarang dan jadilah bagian dari keluarga besar
              kami.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="bg-amber-500 text-white hover:bg-amber-600"
                onClick={() =>
                  document
                    .getElementById("persyaratan")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                Cara Mendaftar
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white"
                onClick={() => navigate("kontak")}
              >
                <Phone className="h-4 w-4" />
                Hubungi Panitia
              </Button>
            </div>

            {/* Quick stats */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
              {[
                { label: "Kuota Siswa Baru", value: "120" },
                { label: "Ruang Kelas", value: "12" },
                { label: "Guru & Staf", value: "28" },
                { label: "Akreditasi", value: "A" },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl bg-white/10 backdrop-blur-sm p-3 text-center ring-1 ring-white/15"
                >
                  <div className="text-2xl sm:text-3xl font-bold">
                    {s.value}
                  </div>
                  <div className="text-xs text-primary-foreground/80">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </Container>
      </section>

      {/* BENEFITS */}
      <section className="py-16 sm:py-20 bg-background">
        <Container>
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="h-1 w-8 rounded-full bg-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Keunggulan Kami
              </span>
              <span className="h-1 w-8 rounded-full bg-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
              Kenapa Memilih SD Negeri Harapan Bangsa?
            </h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Kami berkomitmen memberikan pendidikan terbaik untuk tumbuh kembang
              anak Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((b, i) => (
              <motion.div
                key={b.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (i % 3) * 0.05 }}
                className="group rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <b.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-foreground">{b.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {b.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* PERSYARATAN */}
      <section id="persyaratan" className="py-16 sm:py-20 bg-muted/30">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <div>
              <div className="flex items-center justify-center gap-2 mb-2 lg:justify-start">
                <span className="h-1 w-8 rounded-full bg-primary" />
                <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Persyaratan
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Persyaratan Pendaftaran
              </h2>
              <p className="mt-2 text-muted-foreground">
                Siapkan dokumen-dokumen berikut sebelum mendaftar:
              </p>
              <ul className="mt-6 space-y-3">
                {PERSYARATAN.map((p, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.04 }}
                    className="flex items-start gap-3 rounded-xl border bg-card p-4 shadow-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm text-foreground leading-relaxed pt-0.5">
                      {p}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>

            <div className="lg:sticky lg:top-24">
              <div className="rounded-2xl bg-gradient-to-br from-primary to-emerald-700 p-6 sm:p-8 text-primary-foreground shadow-md">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="h-5 w-5 text-amber-400" />
                  <span className="text-sm font-semibold uppercase tracking-wider text-amber-300">
                    Waktu Pendaftaran
                  </span>
                </div>
                <h3 className="text-2xl font-bold">1 Juni - 30 Juni 2025</h3>
                <p className="mt-1 text-primary-foreground/80">
                  Pendaftaran dibuka setiap hari kerja, pukul 08.00 - 14.00 WIB.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-white/10 p-3">
                    <div className="text-primary-foreground/70">Kuota</div>
                    <div className="font-bold">120 siswa</div>
                  </div>
                  <div className="rounded-lg bg-white/10 p-3">
                    <div className="text-primary-foreground/70">Usia</div>
                    <div className="font-bold">7-12 tahun</div>
                  </div>
                </div>
                <Button
                  onClick={() => navigate("kontak")}
                  className="mt-6 w-full bg-amber-500 text-white hover:bg-amber-600"
                  size="lg"
                >
                  <Phone className="h-4 w-4" />
                  Hubungi Panitia
                </Button>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* TAHAPAN */}
      <section className="py-16 sm:py-20 bg-background">
        <Container>
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="h-1 w-8 rounded-full bg-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Tahapan
              </span>
              <span className="h-1 w-8 rounded-full bg-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
              Tahapan Pendaftaran
            </h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Ikuti 5 tahapan sederhana berikut untuk bergabung dengan sekolah
              kami.
            </p>
          </div>

          <div className="relative">
            {/* Connector line */}
            <div className="absolute left-6 sm:left-1/2 top-0 bottom-0 w-0.5 bg-border sm:-translate-x-1/2" />
            <div className="space-y-6">
              {TAHAPAN.map((t, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className={
                    "relative flex items-start gap-4 sm:gap-0 " +
                    (i % 2 === 0
                      ? "sm:flex-row-reverse sm:text-right"
                      : "")
                  }
                >
                  <div className="absolute left-6 sm:left-1/2 sm:-translate-x-1/2 z-10">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
                      <t.icon className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="ml-16 sm:ml-0 sm:w-1/2 sm:px-8">
                    <div className="rounded-2xl border bg-card p-5 shadow-sm">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge
                          variant="secondary"
                          className="bg-primary/10 text-primary border-transparent"
                        >
                          Tahap {i + 1}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-foreground">{t.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                        {t.desc}
                      </p>
                    </div>
                  </div>
                  <div className="hidden sm:block sm:w-1/2" />
                </motion.div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* JADWAL */}
      <section className="py-16 sm:py-20 bg-muted/30">
        <Container>
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="h-1 w-8 rounded-full bg-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Jadwal
              </span>
              <span className="h-1 w-8 rounded-full bg-primary" />
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
              Jadwal PPDB 2025/2026
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-primary text-primary-foreground">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold">
                      Tahapan
                    </th>
                    <th className="px-5 py-3 text-left font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        Tanggal
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {JADWAL.map((j, i) => (
                    <tr
                      key={i}
                      className={
                        "border-t " +
                        (i % 2 === 0 ? "bg-background" : "bg-muted/30")
                      }
                    >
                      <td className="px-5 py-3.5 font-medium text-foreground">
                        {j.tahap}
                      </td>
                      <td className="px-5 py-3.5 text-muted-foreground">
                        {j.tanggal}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Container>
      </section>

      {/* KONTAK PANITIA */}
      <section className="py-16 sm:py-20 bg-background">
        <Container>
          <div className="rounded-3xl bg-gradient-to-br from-primary to-emerald-700 p-8 sm:p-12 text-primary-foreground text-center shadow-md">
            <Badge className="mb-4 bg-amber-400 text-slate-900 border-transparent">
              <Sparkles className="h-3 w-3" />
              Panitia PPDB 2025/2026
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
              Butuh Bantuan? Hubungi Panitia Kami
            </h2>
            <p className="mt-3 text-primary-foreground/90 max-w-2xl mx-auto">
              Tim panitia PPDB siap membantu menjawab pertanyaan Anda. Jangan
              ragu untuk menghubungi kami melalui kontak di bawah ini.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <div className="rounded-xl bg-white/10 backdrop-blur-sm p-5 ring-1 ring-white/15">
                <Phone className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                <div className="text-xs text-primary-foreground/70">Telepon</div>
                <div className="font-bold">(022) 6612-3456</div>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm p-5 ring-1 ring-white/15">
                <Mail className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                <div className="text-xs text-primary-foreground/70">Email</div>
                <div className="font-bold break-all">info@sd-harapanbangsa.sch.id</div>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-sm p-5 ring-1 ring-white/15">
                <MapPin className="mx-auto mb-2 h-6 w-6 text-amber-400" />
                <div className="text-xs text-primary-foreground/70">Sekretariat</div>
                <div className="font-bold text-sm">Jl. Pendidikan No. 45, Bandung</div>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                onClick={() => navigate("kontak")}
                size="lg"
                className="bg-amber-500 text-white hover:bg-amber-600"
              >
                <Mail className="h-4 w-4" />
                Kirim Pesan
              </Button>
              <Button
                onClick={() => navigate("profil")}
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white"
              >
                <BookOpen className="h-4 w-4" />
                Profil Sekolah
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
