"use client";

import { useEffect, useState, useMemo } from "react";
import { useSite } from "@/store/site";
import { Container, PageBanner, EmptyState } from "@/components/site/shared";
import { api, formatDate, excerpt } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  ArrowLeft,
  AlertCircle,
  Megaphone,
  CalendarDays,
  ChevronRight,
  Download,
  FileText,
  Info,
} from "lucide-react";

type Pengumuman = {
  id: string;
  title: string;
  content: string;
  attachment?: string;
  fileName?: string;
  priority: string;
  createdAt: string;
};

/* ============================================================
   LIST
============================================================ */
function PengumumanList() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Pengumuman[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState<"all" | "penting" | "normal">(
    "all"
  );

  useEffect(() => {
    api<Pengumuman[]>("/api/pengumuman")
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let r = items;
    if (q) {
      const k = q.toLowerCase();
      r = r.filter(
        (p) =>
          p.title.toLowerCase().includes(k) ||
          p.content.toLowerCase().includes(k)
      );
    }
    if (priority !== "all") r = r.filter((p) => p.priority === priority);
    return r;
  }, [items, q, priority]);

  return (
    <>
      <PageBanner
        title="Pengumuman"
        description="Informasi resmi dan pengumuman penting dari SD Negeri Harapan Bangsa."
        breadcrumb="Beranda / Pengumuman"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari pengumuman..."
              className="pl-9"
            />
          </div>
          <div className="flex gap-1.5 rounded-md border bg-muted/40 p-1">
            {[
              { v: "all", l: "Semua" },
              { v: "penting", l: "Penting" },
              { v: "normal", l: "Normal" },
            ].map((opt) => (
              <button
                key={opt.v}
                onClick={() => setPriority(opt.v as any)}
                className={
                  "rounded px-3 py-1.5 text-xs font-medium transition " +
                  (priority === opt.v
                    ? "bg-background shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground")
                }
              >
                {opt.l}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Megaphone}
            title="Tidak ada pengumuman"
            description={q || priority !== "all" ? "Coba filter lain." : undefined}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((p) => {
              const penting = p.priority === "penting";
              return (
                <button
                  key={p.id}
                  onClick={() => navigate("pengumuman-detail", p.id)}
                  className="group flex w-full items-start gap-4 rounded-xl border bg-card p-4 sm:p-5 text-left shadow-sm hover:shadow-md hover:border-primary/40 transition-all"
                >
                  <div
                    className={
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg " +
                      (penting
                        ? "bg-destructive/10 text-destructive"
                        : "bg-primary/10 text-primary")
                    }
                  >
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      {penting && (
                        <Badge
                          variant="destructive"
                          className="text-[10px] px-1.5 py-0"
                        >
                          Penting
                        </Badge>
                      )}
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarDays className="h-3 w-3" />
                        {formatDate(p.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {p.title}
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                      {excerpt(p.content, 140)}
                    </p>
                  </div>
                  <ChevronRight className="mt-3 h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition" />
                </button>
              );
            })}
          </div>
        )}
      </Container>
    </>
  );
}

/* ============================================================
   DETAIL
============================================================ */
function PengumumanDetail() {
  const param = useSite((s) => s.param);
  const navigate = useSite((s) => s.navigate);
  const [item, setItem] = useState<Pengumuman | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!param) return;
    let active = true;
    api<Pengumuman>(`/api/pengumuman/${param}`)
      .then((d) => {
        if (active) setItem(d);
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

  const paras = item ? item.content.split("\n").filter(Boolean) : [];
  const penting = item?.priority === "penting";

  return (
    <>
      <PageBanner
        title="Detail Pengumuman"
        breadcrumb="Beranda / Pengumuman / Detail"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        <Button
          variant="ghost"
          onClick={() => navigate("pengumuman")}
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke pengumuman
        </Button>

        {loading ? (
          <div className="max-w-3xl space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-10/12" />
          </div>
        ) : notFound || !item ? (
          <EmptyState
            icon={Megaphone}
            title="Pengumuman tidak ditemukan"
            description="Pengumuman yang Anda cari tidak tersedia."
          />
        ) : (
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {penting ? (
                <Badge variant="destructive">
                  <AlertCircle className="h-3 w-3" />
                  Penting
                </Badge>
              ) : (
                <Badge variant="secondary">Normal</Badge>
              )}
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5" />
                {formatDate(item.createdAt)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
              {item.title}
            </h1>

            <div className="mt-6 space-y-4 text-foreground/90 leading-relaxed">
              {paras.length === 0 ? (
                <p className="text-muted-foreground">Tidak ada konten.</p>
              ) : (
                paras.map((p, i) => (
                  <p key={i} className="text-justify whitespace-pre-line">
                    {p}
                  </p>
                ))
              )}
            </div>

            {item.attachment && (
              <div className="mt-8 rounded-xl border bg-muted/30 p-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {item.fileName || "Lampiran"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Unduh lampiran pengumuman ini
                  </p>
                </div>
                <Button asChild size="sm">
                  <a
                    href={item.attachment}
                    target="_blank"
                    rel="noreferrer"
                    download
                  >
                    <Download className="h-4 w-4" />
                    Unduh
                  </a>
                </Button>
              </div>
            )}

            <div className="mt-8 flex items-start gap-2 rounded-lg bg-primary/5 border border-primary/20 p-4 text-sm text-muted-foreground">
              <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
              <p>
                Pengumuman ini diterbitkan oleh SD Negeri Harapan Bangsa pada{" "}
                {formatDate(item.createdAt)}. Untuk informasi lebih lanjut,
                silakan hubungi sekolah.
              </p>
            </div>
          </div>
        )}
      </Container>
    </>
  );
}

export default function Pengumuman() {
  const view = useSite((s) => s.view);
  const param = useSite((s) => s.param);
  if (view === "pengumuman-detail")
    return <PengumumanDetail key={param} />;
  return <PengumumanList />;
}
