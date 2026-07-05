"use client";

import { useEffect, useState, useMemo } from "react";
import { useSite } from "@/store/site";
import {
  Container,
  PageBanner,
  SectionHeader,
  ImageWithFallback,
  EmptyState,
  GridSkeleton,
} from "@/components/site/shared";
import { api, parseJSON } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  ArrowLeft,
  Mail,
  Phone,
  Award,
  GraduationCap,
  Briefcase,
  IdCard,
  Trophy,
  User,
} from "lucide-react";

type Guru = {
  id: string;
  name: string;
  photo?: string;
  jabatan: string;
  mapel?: string;
  nip?: string;
  pendidikan?: string;
  pengalaman?: string;
  prestasi?: string;
  email?: string;
  phone?: string;
};

/* ============================================================
   LIST
============================================================ */
function GuruList() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Guru[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");

  useEffect(() => {
    api<Guru[]>("/api/guru")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    if (!q) return items;
    const k = q.toLowerCase();
    return items.filter(
      (g) =>
        g.name.toLowerCase().includes(k) ||
        g.jabatan.toLowerCase().includes(k) ||
        (g.mapel || "").toLowerCase().includes(k)
    );
  }, [items, q]);

  return (
    <>
      <PageBanner
        title="Guru & Tenaga Kependidikan"
        description="Tim pendidik profesional dan berdedikasi yang siap membimbing anak-anak Anda menuju kesuksesan."
        breadcrumb="Beranda / Guru"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        <div className="mb-8 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari nama, jabatan, atau mata pelajaran..."
              className="pl-9"
            />
          </div>
        </div>

        {loading ? (
          <GridSkeleton count={8} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={User}
            title="Tidak ada guru ditemukan"
            description={q ? "Coba kata kunci lain." : undefined}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((g, i) => (
              <button
                key={g.id}
                onClick={() => navigate("guru-detail", g.id)}
                className="group text-left rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
                style={{ animationDelay: `${i * 0.03}s` }}
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted relative">
                  <ImageWithFallback
                    src={g.photo}
                    alt={g.name}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    fallbackText={g.name}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
                  <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-transparent">
                    {g.jabatan}
                  </Badge>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                    {g.name}
                  </h3>
                  {g.mapel && g.mapel !== "-" && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                      {g.mapel}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}

/* ============================================================
   DETAIL
============================================================ */
function GuruDetail() {
  const param = useSite((s) => s.param);
  const navigate = useSite((s) => s.navigate);
  const [guru, setGuru] = useState<Guru | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!param) return;
    let active = true;
    api<Guru>(`/api/guru/${param}`)
      .then((d) => {
        if (active) setGuru(d);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [param]);

  const pendidikan = parseJSON<string[]>(guru?.pendidikan, []);

  return (
    <>
      <PageBanner
        title="Profil Guru"
        breadcrumb="Beranda / Guru / Detail"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        <Button
          variant="ghost"
          onClick={() => navigate("guru")}
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke daftar guru
        </Button>

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
            </div>
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-10/12" />
            </div>
          </div>
        ) : notFound || !guru ? (
          <EmptyState
            icon={User}
            title="Guru tidak ditemukan"
            description="Profil guru yang Anda cari tidak tersedia."
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Left column */}
            <div className="lg:col-span-1">
              <div className="rounded-2xl border bg-card overflow-hidden shadow-sm">
                <div className="aspect-[4/5] bg-muted">
                  <ImageWithFallback
                    src={guru.photo}
                    alt={guru.name}
                    className="h-full w-full object-cover"
                    fallbackText={guru.name}
                  />
                </div>
                <div className="p-5">
                  <h2 className="text-xl font-bold text-foreground">
                    {guru.name}
                  </h2>
                  <Badge className="mt-2 bg-primary/10 text-primary border-transparent">
                    {guru.jabatan}
                  </Badge>
                  {guru.mapel && guru.mapel !== "-" && (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Mata Pelajaran: {guru.mapel}
                    </p>
                  )}

                  <div className="mt-5 space-y-2 border-t pt-4">
                    {guru.email && (
                      <a
                        href={`mailto:${guru.email}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition"
                      >
                        <Mail className="h-4 w-4 text-primary" />
                        <span className="truncate">{guru.email}</span>
                      </a>
                    )}
                    {guru.phone && (
                      <a
                        href={`tel:${guru.phone}`}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition"
                      >
                        <Phone className="h-4 w-4 text-primary" />
                        {guru.phone}
                      </a>
                    )}
                    {guru.nip && guru.nip !== "-" && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <IdCard className="h-4 w-4 text-primary" />
                        NIP. {guru.nip}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right column */}
            <div className="lg:col-span-2 space-y-5">
              <div className="rounded-2xl border bg-card p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  Riwayat Pendidikan
                </h3>
                {pendidikan.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Tidak ada data pendidikan.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {pendidikan.map((p, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 rounded-lg bg-muted/40 p-3"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {i + 1}
                        </span>
                        <span className="text-sm text-foreground">{p}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {guru.pengalaman && (
                <div className="rounded-2xl border bg-card p-6 shadow-sm">
                  <h3 className="flex items-center gap-2 text-lg font-bold mb-3">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Pengalaman
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {guru.pengalaman}
                  </p>
                </div>
              )}

              {guru.prestasi && (
                <div className="rounded-2xl border bg-card p-6 shadow-sm">
                  <h3 className="flex items-center gap-2 text-lg font-bold mb-3">
                    <Trophy className="h-5 w-5 text-amber-500" />
                    Prestasi & Penghargaan
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {guru.prestasi}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </Container>
    </>
  );
}

export default function Guru() {
  const view = useSite((s) => s.view);
  const param = useSite((s) => s.param);
  if (view === "guru-detail")
    return <GuruDetail key={param} />;
  return <GuruList />;
}
