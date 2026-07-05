"use client";

import { useEffect, useState, useMemo } from "react";
import { Container, PageBanner, EmptyState, GridSkeleton } from "@/components/site/shared";
import { api, parseJSON } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Trophy,
  Medal,
  Award,
  Star,
  Image as ImageIcon,
  Calendar,
  User,
  Building2,
  GraduationCap,
} from "lucide-react";

type Prestasi = {
  id: string;
  title: string;
  type: string; // siswa | guru | sekolah
  level?: string;
  year: string;
  description?: string;
  dokumentasi?: string;
};

const TYPE_META: Record<
  string,
  { label: string; icon: any; color: string }
> = {
  siswa: { label: "Siswa", icon: GraduationCap, color: "bg-blue-100 text-blue-700" },
  guru: { label: "Guru", icon: User, color: "bg-purple-100 text-purple-700" },
  sekolah: { label: "Sekolah", icon: Building2, color: "bg-emerald-100 text-emerald-700" },
};

const LEVEL_BADGE: Record<string, string> = {
  kecamatan: "Kecamatan",
  kabupaten: "Kabupaten/Kota",
  provinsi: "Provinsi",
  nasional: "Nasional",
  internasional: "Internasional",
};

function TrophyIcon({ level }: { level?: string }) {
  if (level === "nasional" || level === "internasional")
    return <Trophy className="h-6 w-6" />;
  if (level === "provinsi") return <Medal className="h-6 w-6" />;
  return <Award className="h-6 w-6" />;
}

export default function Prestasi() {
  const [items, setItems] = useState<Prestasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState<string | null>(null);

  useEffect(() => {
    api<Prestasi[]>("/api/prestasi")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    return {
      semua: items.length,
      siswa: items.filter((i) => i.type === "siswa").length,
      guru: items.filter((i) => i.type === "guru").length,
      sekolah: items.filter((i) => i.type === "sekolah").length,
    };
  }, [items]);

  const renderGrid = (list: Prestasi[]) => {
    if (loading) return <GridSkeleton count={6} />;
    if (list.length === 0)
      return (
        <EmptyState
          icon={Trophy}
          title="Belum ada prestasi"
          description="Prestasi pada kategori ini belum tersedia."
        />
      );
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((p, i) => {
          const docs = parseJSON<string[]>(p.dokumentasi, []);
          const meta = TYPE_META[p.type] || TYPE_META.sekolah;
          const TypeIcon = meta.icon;
          return (
            <div
              key={p.id}
              className="group relative overflow-hidden rounded-2xl border bg-card p-5 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-amber-400/10 group-hover:bg-amber-400/20 transition" />
              <div className="relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/20 text-amber-600">
                    <TrophyIcon level={p.level} />
                  </div>
                  <Badge
                    variant="secondary"
                    className={"border-transparent " + meta.color}
                  >
                    <TypeIcon className="h-3 w-3" />
                    {meta.label}
                  </Badge>
                </div>
                <h3 className="font-bold text-foreground line-clamp-2">
                  {p.title}
                </h3>
                {p.description && (
                  <p className="mt-1.5 text-sm text-muted-foreground line-clamp-2">
                    {p.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-2 flex-wrap">
                  {p.level && (
                    <Badge
                      variant="outline"
                      className="text-xs border-primary/30 text-primary"
                    >
                      <Star className="h-3 w-3" />
                      {LEVEL_BADGE[p.level] || p.level}
                    </Badge>
                  )}
                  <Badge
                    variant="outline"
                    className="text-xs border-muted-foreground/30"
                  >
                    <Calendar className="h-3 w-3" />
                    {p.year}
                  </Badge>
                </div>

                {docs.length > 0 && (
                  <div className="mt-3 flex gap-2">
                    {docs.slice(0, 3).map((src, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImg(src)}
                        className="relative h-14 w-14 overflow-hidden rounded-md bg-muted hover:opacity-80 transition"
                      >
                        <img
                          src={src}
                          alt={`Dokumentasi ${idx + 1}`}
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/images/prestasi-1.png";
                          }}
                        />
                      </button>
                    ))}
                    {docs.length > 3 && (
                      <div className="flex h-14 w-14 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground">
                        +{docs.length - 3}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <PageBanner
        title="Prestasi & Penghargaan"
        description="Daftar prestasi yang telah diraih oleh siswa, guru, dan sekolah dalam berbagai bidang dan tingkat."
        breadcrumb="Beranda / Prestasi"
        image="/images/prestasi-1.png"
      />
      <Container className="py-12 sm:py-16">
        <div className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total Prestasi", value: counts.semua, icon: Trophy },
            { label: "Siswa", value: counts.siswa, icon: GraduationCap },
            { label: "Guru", value: counts.guru, icon: User },
            { label: "Sekolah", value: counts.sekolah, icon: Building2 },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-xl border bg-card p-4 text-center shadow-sm"
            >
              <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="text-2xl font-bold text-foreground tabular-nums">
                {s.value}
              </div>
              <div className="text-xs text-muted-foreground">{s.label}</div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="semua" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="semua">Semua ({counts.semua})</TabsTrigger>
            <TabsTrigger value="siswa">
              <GraduationCap className="h-4 w-4" />
              Siswa ({counts.siswa})
            </TabsTrigger>
            <TabsTrigger value="guru">
              <User className="h-4 w-4" />
              Guru ({counts.guru})
            </TabsTrigger>
            <TabsTrigger value="sekolah">
              <Building2 className="h-4 w-4" />
              Sekolah ({counts.sekolah})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="semua">
            {renderGrid(items)}
          </TabsContent>
          <TabsContent value="siswa">
            {renderGrid(items.filter((i) => i.type === "siswa"))}
          </TabsContent>
          <TabsContent value="guru">
            {renderGrid(items.filter((i) => i.type === "guru"))}
          </TabsContent>
          <TabsContent value="sekolah">
            {renderGrid(items.filter((i) => i.type === "sekolah"))}
          </TabsContent>
        </Tabs>
      </Container>

      {activeImg && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveImg(null)}
        >
          <button
            className="absolute top-4 right-4 text-white text-3xl"
            onClick={() => setActiveImg(null)}
            aria-label="Tutup"
          >
            ×
          </button>
          <img
            src={activeImg}
            alt="Dokumentasi prestasi"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
