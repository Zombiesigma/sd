"use client";

import { useEffect, useState, useRef } from "react";
import { useSite } from "@/store/site";
import { api, formatDate, excerpt, parseJSON } from "@/lib/api";
import {
  Container,
  SectionHeader,
  ImageWithFallback,
  EmptyState,
  GridSkeleton,
} from "@/components/site/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  type CarouselApi,
} from "@/components/ui/carousel";
import { motion } from "framer-motion";
import {
  ChevronRight,
  ArrowRight,
  Quote,
  Users,
  GraduationCap,
  Building2,
  Trophy,
  Sparkles,
  BookOpen,
  FlaskConical,
  Languages,
  Palette,
  Monitor,
  Music,
  AlertCircle,
  Megaphone,
  CalendarDays,
  Eye,
  Phone,
  Info,
} from "lucide-react";

/* ---------- shared types ---------- */
type Banner = {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
};
type Profile = {
  sambutan?: string;
  sambutanFoto?: string;
  kepalaNama?: string;
};
type Statistik = {
  siswa: number;
  guru: number;
  kelas: number;
  prestasi: number;
  alumni: number;
};
type Program = {
  id: string;
  title: string;
  description?: string;
  icon?: string;
};
type Berita = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  thumbnail?: string;
  category?: { name: string; slug: string } | null;
  createdAt: string;
  views: number;
};
type Pengumuman = {
  id: string;
  title: string;
  content: string;
  priority: string;
  createdAt: string;
};
type Prestasi = {
  id: string;
  title: string;
  type: string;
  level?: string;
  year: string;
  description?: string;
};

/* ---------- icon lookups ---------- */
const PROGRAM_ICONS: Record<string, any> = {
  BookOpen,
  FlaskConical,
  Languages,
  Palette,
  Trophy,
  Monitor,
  Music,
  Sparkles,
};

/* ---------- count-up hook ---------- */
function useCountUp(target: number, run: boolean, duration = 1400) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, duration]);
  return val;
}

/* ============================================================
   HERO
============================================================ */
function Hero() {
  const navigate = useSite((s) => s.navigate);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [api2, setApi2] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    api<Banner[]>("/api/banner")
      .then((b) => setBanners(Array.isArray(b) ? b : []))
      .catch(() => setBanners([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!api2) return;
    const onSelect = () => setCurrent(api2.selectedScrollSnap());
    api2.on("select", onSelect);
    const t = setInterval(() => api2.scrollNext(), 6000);
    return () => {
      api2.off("select", onSelect);
      clearInterval(t);
    };
  }, [api2]);

  return (
    <section className="relative">
      {loading ? (
        <div className="h-[60vh] sm:h-[70vh] w-full bg-gradient-to-br from-primary/90 to-primary/70" />
      ) : banners.length === 0 ? (
        <div className="relative h-[60vh] sm:h-[70vh] w-full overflow-hidden bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-center text-primary-foreground px-4">
          <div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Selamat Datang di SD Negeri Harapan Bangsa
            </h1>
            <p className="mt-3 text-primary-foreground/90 max-w-2xl mx-auto">
              Mendidik dengan hati, mencetak generasi cerdas dan berkarakter.
            </p>
            <Button
              onClick={() => navigate("ppdb")}
              className="mt-6 bg-amber-500 text-white hover:bg-amber-600"
            >
              Daftar PPDB 2025/2026
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ) : (
        <Carousel opts={{ loop: true }} setApi={setApi2} className="w-full">
          <CarouselContent>
            {banners.map((b, i) => (
              <CarouselItem key={b.id} className="pl-0">
                <div className="relative h-[60vh] sm:h-[70vh] min-h-[440px] w-full overflow-hidden">
                  <img
                    src={b.image}
                    alt={b.title}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "/images/hero-school.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/30" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <Container className="relative flex h-full items-center">
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: i === current ? 0.1 : 0 }}
                      className="max-w-2xl text-white"
                    >
                      <Badge className="mb-4 bg-amber-500/90 text-white border-transparent">
                        <Sparkles className="h-3 w-3" />
                        SD Negeri Harapan Bangsa
                      </Badge>
                      <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
                        {b.title}
                      </h1>
                      {b.subtitle && (
                        <p className="mt-4 text-base sm:text-lg text-white/90 max-w-xl">
                          {b.subtitle}
                        </p>
                      )}
                      <div className="mt-7 flex flex-wrap gap-3">
                        {b.link === "ppdb" ? (
                          <Button
                            onClick={() => navigate("ppdb")}
                            className="bg-amber-500 text-white hover:bg-amber-600"
                            size="lg"
                          >
                            Daftar Sekarang
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            onClick={() => navigate("profil")}
                            className="bg-primary hover:bg-primary/90"
                            size="lg"
                          >
                            Selengkapnya
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          onClick={() => navigate("kontak")}
                          variant="outline"
                          size="lg"
                          className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white"
                        >
                          Hubungi Kami
                        </Button>
                      </div>
                    </motion.div>
                  </Container>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {banners.length > 1 && (
            <>
              <CarouselPrevious className="left-3 sm:left-6 bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white" />
              <CarouselNext className="right-3 sm:right-6 bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white" />
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => api2?.scrollTo(i)}
                    aria-label={`Slide ${i + 1}`}
                    className={
                      "h-2 rounded-full transition-all " +
                      (i === current ? "w-7 bg-white" : "w-2 bg-white/50")
                    }
                  />
                ))}
              </div>
            </>
          )}
        </Carousel>
      )}
    </section>
  );
}

/* ============================================================
   SAMBUTAN
============================================================ */
function Sambutan() {
  const navigate = useSite((s) => s.navigate);
  const [p, setP] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Profile>("/api/profil")
      .then(setP)
      .catch(() => setP(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-background">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-sm">
              <div className="absolute -top-4 -left-4 h-full w-full rounded-2xl bg-primary/10" />
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-lg">
                <ImageWithFallback
                  src={p?.sambutanFoto || "/images/kepala-sekolah.png"}
                  alt={p?.kepalaNama || "Kepala Sekolah"}
                  className="h-full w-full object-cover"
                  fallbackText="KS"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-lg max-w-[200px]">
                <Quote className="mb-1 h-4 w-4 opacity-80" />
                <p className="text-sm font-semibold leading-tight">
                  {loading
                    ? "..."
                    : p?.kepalaNama || "Kepala Sekolah"}
                </p>
                <p className="text-xs text-primary-foreground/80">
                  Kepala Sekolah
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-7"
          >
            <SectionHeader
              title="Sambutan Kepala Sekolah"
              subtitle="Sambutan"
            />
            {loading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-10/12" />
                <Skeleton className="h-4 w-9/12" />
              </div>
            ) : (
              <>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {(p?.sambutan || "")
                    .split("\n")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  {(p?.sambutan || "").split("\n").filter(Boolean).length >
                    2 && (
                    <p className="text-muted-foreground/70 italic">
                      {excerpt(p?.sambutan || "", 100)}
                    </p>
                  )}
                </div>
                <div className="mt-6 flex items-center gap-4">
                  <Button onClick={() => navigate("profil")} variant="default">
                    Baca selengkapnya
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                  <div className="text-sm">
                    <div className="font-semibold text-foreground">
                      {p?.kepalaNama || "Kepala Sekolah"}
                    </div>
                    <div className="text-muted-foreground">
                      Kepala SD Negeri Harapan Bangsa
                    </div>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

/* ============================================================
   STATISTIK
============================================================ */
function Statistik() {
  const [stats, setStats] = useState<Statistik | null>(null);
  const [run, setRun] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api<Statistik>("/api/statistik")
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setRun(true);
          obs.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const items = [
    { icon: Users, value: stats?.siswa ?? 0, label: "Siswa" },
    { icon: GraduationCap, value: stats?.guru ?? 0, label: "Guru & Staf" },
    { icon: Building2, value: stats?.kelas ?? 0, label: "Ruang Kelas" },
    { icon: Trophy, value: stats?.prestasi ?? 0, label: "Prestasi" },
    { icon: Sparkles, value: stats?.alumni ?? 0, label: "Alumni" },
  ];

  return (
    <section
      ref={ref}
      className="relative py-16 sm:py-20 bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground overflow-hidden"
    >
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white blur-3xl" />
        <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-amber-300 blur-3xl" />
      </div>
      <Container className="relative">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="h-1 w-8 rounded-full bg-amber-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Statistik Singkat
            </span>
            <span className="h-1 w-8 rounded-full bg-amber-400" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            SD Harapan Bangsa dalam Angka
          </h2>
          <p className="mt-2 text-primary-foreground/80 max-w-2xl mx-auto">
            Komitmen kami untuk pendidikan berkualitas tercermin dari pencapaian
            berikut.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {items.map((it, i) => (
            <StatItem key={i} {...it} run={run} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function StatItem({
  icon: Icon,
  value,
  label,
  run,
}: {
  icon: any;
  value: number;
  label: string;
  run: boolean;
}) {
  const v = useCountUp(value, run);
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl bg-white/10 backdrop-blur-sm p-5 text-center ring-1 ring-white/15 hover:bg-white/15 transition"
    >
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-400 text-slate-900">
        <Icon className="h-6 w-6" />
      </div>
      <div className="text-3xl sm:text-4xl font-bold tabular-nums">{v}+</div>
      <div className="mt-1 text-sm text-primary-foreground/80">{label}</div>
    </motion.div>
  );
}

/* ============================================================
   PROGRAM UNGGULAN
============================================================ */
function ProgramUnggulan() {
  const [items, setItems] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Program[]>("/api/program")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-muted/30">
      <Container>
        <SectionHeader
          title="Program Unggulan"
          subtitle="Unggulan Kami"
          align="center"
        />
        {loading ? (
          <GridSkeleton count={6} />
        ) : items.length === 0 ? (
          <EmptyState icon={Sparkles} title="Belum ada program" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p, i) => {
              const Icon = PROGRAM_ICONS[p.icon || ""] || Sparkles;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: (i % 3) * 0.05 }}
                  className="group rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground">
                    {p.title}
                  </h3>
                  {p.description && (
                    <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                      {p.description}
                    </p>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ============================================================
   BERITA TERBARU
============================================================ */
function BeritaTerbaru() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Berita[]>("/api/berita?limit=3&status=published")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-background">
      <Container>
        <SectionHeader
          title="Berita Terbaru"
          subtitle="Kabar Terkini"
          action={
            <Button
              variant="outline"
              onClick={() => navigate("berita")}
              className="hidden sm:inline-flex"
            >
              Lihat Semua Berita
              <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        {loading ? (
          <GridSkeleton count={3} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Belum ada berita"
            description="Berita terbaru akan tampil di sini."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {items.map((b, i) => (
              <motion.button
                key={b.id}
                onClick={() => navigate("berita-detail", b.slug)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group text-left rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <img
                    src={b.thumbnail || "/images/news-1.png"}
                    alt={b.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        "/images/news-1.png";
                    }}
                  />
                  {b.category && (
                    <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground border-transparent">
                      {b.category.name}
                    </Badge>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatDate(b.createdAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" />
                      {b.views}
                    </span>
                  </div>
                  <h3 className="font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                    {b.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                    {b.excerpt || excerpt(b.title, 120)}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:gap-2 transition-all">
                    Baca selengkapnya
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
        <div className="mt-8 sm:hidden">
          <Button
            variant="outline"
            onClick={() => navigate("berita")}
            className="w-full"
          >
            Lihat Semua Berita
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Container>
    </section>
  );
}

/* ============================================================
   PENGUMUMAN
============================================================ */
function PengumumanPenting() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Pengumuman[]>("/api/pengumuman?limit=4")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-muted/30">
      <Container>
        <SectionHeader
          title="Pengumuman Penting"
          subtitle="Informasi"
          action={
            <Button
              variant="outline"
              onClick={() => navigate("pengumuman")}
              className="hidden sm:inline-flex"
            >
              Lihat Semua
              <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon={Megaphone} title="Belum ada pengumuman" />
        ) : (
          <div className="space-y-3">
            {items.map((p, i) => {
              const penting = p.priority === "penting";
              return (
                <motion.button
                  key={p.id}
                  onClick={() => navigate("pengumuman-detail", p.id)}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className="group flex w-full items-start gap-4 rounded-xl border bg-card p-4 text-left shadow-sm hover:shadow-md hover:border-primary/40 transition-all"
                >
                  <div
                    className={
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg " +
                      (penting
                        ? "bg-destructive/10 text-destructive"
                        : "bg-primary/10 text-primary")
                    }
                  >
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {penting && (
                        <Badge
                          variant="destructive"
                          className="text-[10px] px-1.5 py-0"
                        >
                          Penting
                        </Badge>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDate(p.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {excerpt(p.content, 100)}
                    </p>
                  </div>
                  <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition" />
                </motion.button>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ============================================================
   PRESTASI
============================================================ */
function PrestasiSekolah() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Prestasi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Prestasi[]>("/api/prestasi?type=sekolah&limit=4")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="py-16 sm:py-20 bg-background">
      <Container>
        <SectionHeader
          title="Prestasi Sekolah"
          subtitle="Kebanggaan Kami"
          action={
            <Button
              variant="outline"
              onClick={() => navigate("prestasi")}
              className="hidden sm:inline-flex"
            >
              Lihat Semua Prestasi
              <ArrowRight className="h-4 w-4" />
            </Button>
          }
        />
        {loading ? (
          <GridSkeleton count={4} className="sm:grid-cols-2 lg:grid-cols-4" />
        ) : items.length === 0 ? (
          <EmptyState icon={Trophy} title="Belum ada prestasi" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {items.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group relative overflow-hidden rounded-2xl border bg-gradient-to-br from-card to-muted/30 p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-amber-400/10 group-hover:bg-amber-400/20 transition" />
                <div className="relative">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600 mb-4">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <Badge className="mb-2 bg-primary/10 text-primary border-transparent">
                    {p.level || "Sekolah"}
                  </Badge>
                  <h3 className="font-bold text-foreground line-clamp-2">
                    {p.title}
                  </h3>
                  {p.description && (
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-3 text-xs text-muted-foreground">
                    Tahun {p.year}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

/* ============================================================
   CTA
============================================================ */
function CTA() {
  const navigate = useSite((s) => s.navigate);
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto"
        >
          <Badge className="mb-4 bg-amber-400 text-slate-900 border-transparent">
            <Sparkles className="h-3 w-3" />
            Tahun Ajaran 2025/2026
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
            Daftar PPDB 2025/2026 Sekarang!
          </h2>
          <p className="mt-4 text-primary-foreground/90 max-w-2xl mx-auto">
            Wujudkan masa depan cerah anak Anda bersama SD Negeri Harapan
            Bangsa. Pendaftaran dibuka untuk tahun ajaran 2025/2026.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              onClick={() => navigate("ppdb")}
              size="lg"
              className="bg-amber-500 text-white hover:bg-amber-600"
            >
              Daftar PPDB
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => navigate("kontak")}
              size="lg"
              variant="outline"
              className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white"
            >
              <Phone className="h-4 w-4" />
              Kontak
            </Button>
            <Button
              onClick={() => navigate("profil")}
              size="lg"
              variant="outline"
              className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white"
            >
              <Info className="h-4 w-4" />
              Informasi
            </Button>
          </div>
        </motion.div>
      </Container>
    </section>
  );
}

/* ============================================================
   MAIN
============================================================ */
export default function Beranda() {
  return (
    <>
      <Hero />
      <Sambutan />
      <Statistik />
      <ProgramUnggulan />
      <BeritaTerbaru />
      <PengumumanPenting />
      <PrestasiSekolah />
      <CTA />
    </>
  );
}
