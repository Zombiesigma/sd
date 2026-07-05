"use client";

import { useEffect, useState, useMemo } from "react";
import { Container, PageBanner, EmptyState } from "@/components/site/shared";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Search,
  Download,
  FileText,
  FileImage,
  FileSpreadsheet,
  File as FileIcon,
  Eye,
  Folder,
  HardDrive,
} from "lucide-react";

type Kategori = { id: string; name: string };
type Dokumen = {
  id: string;
  title: string;
  deskripsi?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  downloads: number;
  category?: Kategori | null;
};

function fileIcon(type?: string) {
  const t = (type || "").toLowerCase();
  if (t.includes("pdf")) return FileText;
  if (t.includes("doc")) return FileText;
  if (t.includes("xls") || t.includes("csv")) return FileSpreadsheet;
  if (t.includes("img") || t.includes("png") || t.includes("jpg"))
    return FileImage;
  return FileIcon;
}

function fileIconColor(type?: string) {
  const t = (type || "").toLowerCase();
  if (t.includes("pdf")) return "bg-destructive/10 text-destructive";
  if (t.includes("doc")) return "bg-blue-100 text-blue-700";
  if (t.includes("xls") || t.includes("csv"))
    return "bg-emerald-100 text-emerald-700";
  if (t.includes("img")) return "bg-purple-100 text-purple-700";
  return "bg-muted text-muted-foreground";
}

export default function Unduhan() {
  const [items, setItems] = useState<Dokumen[]>([]);
  const [categories, setCategories] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string>("");
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Dokumen[]>("/api/dokumen").catch(() => []),
      api<Kategori[]>("/api/kategori-dokumen").catch(() => []),
    ]).then(([d, c]) => {
      setItems(Array.isArray(d) ? d : []);
      setCategories(Array.isArray(c) ? c : []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    let r = items;
    if (q) {
      const k = q.toLowerCase();
      r = r.filter(
        (d) =>
          d.title.toLowerCase().includes(k) ||
          (d.deskripsi || "").toLowerCase().includes(k)
      );
    }
    if (activeCat) r = r.filter((d) => d.category?.id === activeCat);
    return r;
  }, [items, q, activeCat]);

  const totalDownloads = items.reduce((sum, d) => sum + (d.downloads || 0), 0);

  const handleDownload = async (d: Dokumen) => {
    setDownloading(d.id);
    try {
      // Increment download counter
      await api(`/api/dokumen/${d.id}/download`).catch(() => {});
      // Open file
      if (d.fileUrl && d.fileUrl !== "#") {
        window.open(d.fileUrl, "_blank", "noopener,noreferrer");
      } else {
        toast.info("File belum tersedia untuk diunduh", {
          description: d.fileName || d.title,
        });
      }
      // Optimistic update
      setItems((prev) =>
        prev.map((p) =>
          p.id === d.id ? { ...p, downloads: p.downloads + 1 } : p
        )
      );
    } finally {
      setDownloading(null);
    }
  };

  return (
    <>
      <PageBanner
        title="Pusat Unduhan"
        description="Akses dokumen, modul pembelajaran, formulir, dan surat edaran dari SD Negeri Harapan Bangsa."
        breadcrumb="Beranda / Unduhan"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border bg-card p-4 text-center shadow-sm">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Folder className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold tabular-nums">
              {items.length}
            </div>
            <div className="text-xs text-muted-foreground">Total Dokumen</div>
          </div>
          <div className="rounded-xl border bg-card p-4 text-center shadow-sm">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Download className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold tabular-nums">
              {totalDownloads}
            </div>
            <div className="text-xs text-muted-foreground">Total Unduhan</div>
          </div>
          <div className="col-span-2 sm:col-span-1 rounded-xl border bg-card p-4 text-center shadow-sm">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <HardDrive className="h-5 w-5" />
            </div>
            <div className="text-2xl font-bold tabular-nums">
              {categories.length}
            </div>
            <div className="text-xs text-muted-foreground">Kategori</div>
          </div>
        </div>

        {/* Search & filter */}
        <div className="mb-6 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari dokumen..."
              className="pl-9"
            />
          </div>
          <select
            value={activeCat}
            onChange={(e) => setActiveCat(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Folder}
            title="Tidak ada dokumen"
            description={q || activeCat ? "Coba filter lain." : undefined}
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((d) => {
              const Icon = fileIcon(d.fileType);
              const iconColor = fileIconColor(d.fileType);
              return (
                <div
                  key={d.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border bg-card p-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div
                    className={
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg " +
                      iconColor
                    }
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-foreground line-clamp-1">
                        {d.title}
                      </h3>
                      {d.category && (
                        <Badge
                          variant="secondary"
                          className="bg-primary/10 text-primary border-transparent text-[10px]"
                        >
                          {d.category.name}
                        </Badge>
                      )}
                      {d.fileType && (
                        <Badge variant="outline" className="text-[10px] uppercase">
                          {d.fileType}
                        </Badge>
                      )}
                    </div>
                    {d.deskripsi && (
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                        {d.deskripsi}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      {d.fileName && (
                        <span className="font-mono truncate max-w-[200px]">
                          {d.fileName}
                        </span>
                      )}
                      {d.fileSize && <span>• {d.fileSize}</span>}
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {d.downloads} unduhan
                      </span>
                    </div>
                  </div>
                  <Button
                    onClick={() => handleDownload(d)}
                    disabled={downloading === d.id}
                    className="shrink-0"
                  >
                    {downloading === d.id ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Mengunduh...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4" />
                        Unduh
                      </>
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Container>
    </>
  );
}
