"use client";

import { useEffect, useState } from "react";
import {
  Container,
  PageBanner,
  SectionHeader,
  ImageWithFallback,
  EmptyState,
} from "@/components/site/shared";
import { api, parseJSON } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DoorOpen,
  BookOpen,
  Monitor,
  FlaskConical,
  Trophy,
  Building2,
  Utensils,
  HeartPulse,
  Trees,
  Users,
  Sparkles,
  Award,
  Quote,
  History,
  Target,
  IdCard,
  BadgeCheck,
  Network,
  MessageSquare,
  Building,
  CheckCircle2,
} from "lucide-react";

type Fasilitas = { nama: string; icon?: string; desc?: string };

type Profile = {
  sejarah?: string;
  visi?: string;
  misi?: string;
  identitas?: string;
  akreditasi?: string;
  strukturImg?: string;
  sambutan?: string;
  sambutanFoto?: string;
  kepalaNama?: string;
  kepalaNip?: string;
  fasilitas?: string;
};

const FASILITAS_ICONS: Record<string, any> = {
  DoorOpen,
  BookOpen,
  Monitor,
  FlaskConical,
  Trophy,
  Building2,
  Utensils,
  HeartPulse,
  Trees,
  Users,
};

function splitParagraphs(text?: string) {
  if (!text) return [];
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

function TabSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-11/12" />
      <Skeleton className="h-4 w-10/12" />
      <Skeleton className="h-4 w-9/12" />
    </div>
  );
}

export default function Profil() {
  const [p, setP] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Profile>("/api/profil")
      .then(setP)
      .catch(() => setP(null))
      .finally(() => setLoading(false));
  }, []);

  const fasilitas = parseJSON<Fasilitas[]>(p?.fasilitas, []);
  const sejarahParas = splitParagraphs(p?.sejarah);
  const misiLines = splitParagraphs(p?.misi);
  const identitasLines = splitParagraphs(p?.identitas);
  const sambutanParas = splitParagraphs(p?.sambutan);

  return (
    <>
      <PageBanner
        title="Profil Sekolah"
        description="Mengenal lebih dekat SD Negeri Harapan Bangsa — sejarah, visi misi, identitas, akreditasi, dan fasilitas kami."
        breadcrumb="Beranda / Profil Sekolah"
        image="/images/campus.png"
      />

      <Container className="py-12 sm:py-16">
        <Tabs defaultValue="sejarah" className="w-full">
          <div className="overflow-x-auto pb-2 -mx-4 px-4">
            <TabsList className="bg-muted h-auto flex-wrap p-1 gap-1">
              <TabsTrigger value="sejarah" className="gap-1.5">
                <History className="h-4 w-4" />
                Sejarah
              </TabsTrigger>
              <TabsTrigger value="visi-misi" className="gap-1.5">
                <Target className="h-4 w-4" />
                Visi & Misi
              </TabsTrigger>
              <TabsTrigger value="identitas" className="gap-1.5">
                <IdCard className="h-4 w-4" />
                Identitas
              </TabsTrigger>
              <TabsTrigger value="akreditasi" className="gap-1.5">
                <BadgeCheck className="h-4 w-4" />
                Akreditasi
              </TabsTrigger>
              <TabsTrigger value="struktur" className="gap-1.5">
                <Network className="h-4 w-4" />
                Struktur
              </TabsTrigger>
              <TabsTrigger value="sambutan" className="gap-1.5">
                <MessageSquare className="h-4 w-4" />
                Sambutan
              </TabsTrigger>
              <TabsTrigger value="fasilitas" className="gap-1.5">
                <Building className="h-4 w-4" />
                Fasilitas
              </TabsTrigger>
            </TabsList>
          </div>

          {/* SEJARAH */}
          <TabsContent value="sejarah" className="mt-8">
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <SectionHeader title="Sejarah Sekolah" subtitle="Sejarah" />
                {loading ? (
                  <TabSkeleton />
                ) : sejarahParas.length === 0 ? (
                  <EmptyState icon={History} title="Belum ada sejarah" />
                ) : (
                  <div className="space-y-4 text-muted-foreground leading-relaxed">
                    {sejarahParas.map((para, i) => (
                      <p key={i} className="text-justify">
                        {para}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-2xl overflow-hidden border bg-muted/30">
                <img
                  src="/images/campus.png"
                  alt="Gedung Sekolah"
                  className="w-full h-64 object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display =
                      "none";
                  }}
                />
                <div className="p-4">
                  <p className="text-sm font-semibold text-foreground">
                    Gedung SD Negeri Harapan Bangsa
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Berdiri sejak 1985
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* VISI MISI */}
          <TabsContent value="visi-misi" className="mt-8">
            <SectionHeader title="Visi & Misi" subtitle="Visi Misi" />
            {loading ? (
              <TabSkeleton />
            ) : (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <div className="sticky top-24 rounded-2xl bg-gradient-to-br from-primary to-emerald-700 text-primary-foreground p-6 shadow-md">
                    <Target className="mb-3 h-8 w-8 text-amber-400" />
                    <h3 className="text-lg font-bold mb-2">Visi</h3>
                    <p className="text-primary-foreground/90 leading-relaxed">
                      {p?.visi || "—"}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-2">
                  <div className="rounded-2xl border bg-card p-6 shadow-sm">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                      Misi
                    </h3>
                    {misiLines.length === 0 ? (
                      <p className="text-muted-foreground">Belum ada misi.</p>
                    ) : (
                      <ol className="space-y-3">
                        {misiLines.map((m, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                              {i + 1}
                            </span>
                            <span className="text-muted-foreground leading-relaxed pt-0.5">
                              {m.replace(/^\d+\.\s*/, "")}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* IDENTITAS */}
          <TabsContent value="identitas" className="mt-8">
            <SectionHeader title="Identitas Sekolah" subtitle="Identitas" />
            {loading ? (
              <TabSkeleton />
            ) : identitasLines.length === 0 ? (
              <EmptyState icon={IdCard} title="Belum ada identitas" />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {identitasLines.map((line, i) => {
                  const [k, v] = line.split(":");
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4"
                    >
                      <span className="text-sm text-muted-foreground">
                        {k?.trim()}
                      </span>
                      <span className="text-sm font-semibold text-foreground text-right">
                        {v?.trim()}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* AKREDITASI */}
          <TabsContent value="akreditasi" className="mt-8">
            <SectionHeader title="Akreditasi" subtitle="Akreditasi" />
            {loading ? (
              <TabSkeleton />
            ) : (
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-1">
                  <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
                    <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-amber-400/15 text-amber-600">
                      <Award className="h-12 w-12" />
                    </div>
                    <div className="text-5xl font-bold text-amber-600">A</div>
                    <div className="text-sm font-semibold text-foreground mt-1">
                      Akreditasi Unggul
                    </div>
                    <Badge className="mt-3 bg-amber-500 text-white border-transparent">
                      <BadgeCheck className="h-3 w-3" />
                      Tervalidasi BAN-SM
                    </Badge>
                  </div>
                </div>
                <div className="lg:col-span-2 rounded-2xl border bg-card p-6 shadow-sm">
                  <h3 className="text-lg font-bold mb-3">
                    Status Akreditasi Sekolah
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {p?.akreditasi ||
                      "SD Negeri Harapan Bangsa telah meraih Akreditasi A (Unggul) dari Badan Akreditasi Nasional Sekolah/Madrasah (BAN-SM)."}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-muted/40 p-3">
                      <div className="text-muted-foreground">Peringkat</div>
                      <div className="font-bold text-foreground">A (Unggul)</div>
                    </div>
                    <div className="rounded-lg bg-muted/40 p-3">
                      <div className="text-muted-foreground">Lembaga</div>
                      <div className="font-bold text-foreground">BAN-SM</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* STRUKTUR */}
          <TabsContent value="struktur" className="mt-8">
            <SectionHeader
              title="Struktur Organisasi"
              subtitle="Struktur"
            />
            {loading ? (
              <Skeleton className="h-[400px] w-full rounded-2xl" />
            ) : p?.strukturImg ? (
              <div className="rounded-2xl border bg-card p-4 shadow-sm">
                <img
                  src={p.strukturImg}
                  alt="Struktur Organisasi"
                  className="w-full h-auto rounded-lg"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display =
                      "none";
                  }}
                />
              </div>
            ) : (
              <div className="rounded-2xl border bg-card p-10 text-center shadow-sm">
                <Network className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
                <p className="text-muted-foreground">
                  Bagan struktur organisasi belum tersedia. Silakan hubungi
                  sekolah untuk informasi lebih lanjut mengenai struktur
                  organisasi SD Negeri Harapan Bangsa.
                </p>
              </div>
            )}
          </TabsContent>

          {/* SAMBUTAN */}
          <TabsContent value="sambutan" className="mt-8">
            <SectionHeader
              title="Sambutan Kepala Sekolah"
              subtitle="Sambutan"
            />
            {loading ? (
              <TabSkeleton />
            ) : (
              <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-4">
                  <div className="relative mx-auto max-w-xs">
                    <div className="absolute -top-3 -left-3 h-full w-full rounded-2xl bg-primary/10" />
                    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-lg">
                      <ImageWithFallback
                        src={p?.sambutanFoto || "/images/kepala-sekolah.png"}
                        alt={p?.kepalaNama || "Kepala Sekolah"}
                        className="h-full w-full object-cover"
                        fallbackText="KS"
                      />
                    </div>
                  </div>
                  <div className="mt-4 text-center">
                    <div className="font-bold text-foreground">
                      {p?.kepalaNama || "Kepala Sekolah"}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Kepala SD Negeri Harapan Bangsa
                    </div>
                    {p?.kepalaNip && (
                      <div className="text-xs text-muted-foreground mt-1">
                        NIP. {p.kepalaNip}
                      </div>
                    )}
                  </div>
                </div>
                <div className="lg:col-span-8">
                  <div className="rounded-2xl border bg-card p-6 shadow-sm">
                    <Quote className="mb-4 h-8 w-8 text-primary/40" />
                    <div className="space-y-4 text-muted-foreground leading-relaxed">
                      {sambutanParas.length === 0 ? (
                        <p>Belum ada sambutan.</p>
                      ) : (
                        sambutanParas.map((para, i) => (
                          <p key={i} className="text-justify">
                            {para}
                          </p>
                        ))
                      )}
                    </div>
                    <div className="mt-6 text-right">
                      <div className="font-semibold text-foreground">
                        {p?.kepalaNama || "Kepala Sekolah"}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Kepala SD Negeri Harapan Bangsa
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          {/* FASILITAS */}
          <TabsContent value="fasilitas" className="mt-8">
            <SectionHeader title="Fasilitas Sekolah" subtitle="Fasilitas" />
            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-32 rounded-xl" />
                ))}
              </div>
            ) : fasilitas.length === 0 ? (
              <EmptyState icon={Building} title="Belum ada fasilitas" />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {fasilitas.map((f, i) => {
                  const Icon = FASILITAS_ICONS[f.icon || ""] || Building;
                  return (
                    <div
                      key={i}
                      className="group rounded-2xl border bg-card p-5 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
                    >
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="text-sm font-bold text-foreground">
                        {f.nama}
                      </h3>
                      {f.desc && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {f.desc}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </Container>
    </>
  );
}
