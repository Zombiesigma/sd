"use client";
import { useState, useMemo, useRef } from "react";
import { useFetch, AdminHeader, SearchInput, TableSkeleton, AdminEmpty, uploadFile } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Upload, Copy, Download, FileText, Image as ImageIcon, File, Film, Music, Archive, Loader2, Search } from "lucide-react";
import { toast } from "sonner";

interface MediaFile {
  name: string;
  url: string;
  size: number;
  modified: string;
}

function fileIcon(type: string) {
  if (type.startsWith("image/")) return ImageIcon;
  if (type.startsWith("video/")) return Film;
  if (type.startsWith("audio/")) return Music;
  if (type.includes("zip") || type.includes("rar") || type.includes("compressed")) return Archive;
  return File;
}

function isImage(name: string) {
  return /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(name);
}

function formatSize(kb: number) {
  if (kb < 1024) return `${kb} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  return `${(mb / 1024).toFixed(1)} GB`;
}

export default function MediaMgmt() {
  const { data, loading, reload } = useFetch<MediaFile[]>("/api/media");
  const [q, setQ] = useState("");
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<MediaFile | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    if (!q) return data;
    const lq = q.toLowerCase();
    return data.filter((f) => f.name.toLowerCase().includes(lq));
  }, [data, q]);

  const onUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    let success = 0;
    let failed = 0;
    for (const f of Array.from(files)) {
      try {
        await uploadFile(f);
        success++;
      } catch {
        failed++;
      }
    }
    setUploading(false);
    if (success > 0) toast.success(`${success} file terunggah`);
    if (failed > 0) toast.error(`${failed} file gagal diunggah`);
    reload();
    if (fileRef.current) fileRef.current.value = "";
  };

  const copyUrl = async (url: string) => {
    try {
      const absolute = window.location.origin + url;
      await navigator.clipboard.writeText(absolute);
      toast.success("URL disalin ke clipboard");
    } catch {
      toast.error("Gagal menyalin URL");
    }
  };

  return (
    <div>
      <AdminHeader
        title="Media Manager"
        description="Kelola file yang telah diunggah ke server."
      />

      <div
        className="mb-6 rounded-lg border-2 border-dashed border-border bg-muted/30 p-8 text-center transition-colors hover:bg-muted/50"
        onDragOver={(e) => { e.preventDefault(); }}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files) onUpload(e.dataTransfer.files);
        }}
      >
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          {uploading ? <Loader2 className="h-7 w-7 animate-spin" /> : <Upload className="h-7 w-7" />}
        </div>
        <p className="font-medium">
          {uploading ? "Mengunggah file..." : "Seret file ke sini atau klik untuk unggah"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Mendukung banyak file sekaligus.</p>
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => onUpload(e.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          <Upload className="mr-2 h-4 w-4" /> Pilih File
        </Button>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari file..." className="pl-8 max-w-xs" />
        </div>
        <span className="text-sm text-muted-foreground">{filtered.length} file</span>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={FileText} title="Belum ada file" description="Unggah file pertama Anda di atas." />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((f) => {
            const isImg = isImage(f.name);
            const Icon = isImg ? ImageIcon : FileText;
            return (
              <Card key={f.name} className="overflow-hidden">
                <button
                  type="button"
                  className="aspect-square w-full bg-muted"
                  onClick={() => setPreview(f)}
                >
                  {isImg ? (
                    <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Icon className="h-10 w-10" />
                    </div>
                  )}
                </button>
                <CardContent className="p-2">
                  <p className="truncate text-xs font-medium" title={f.name}>{f.name}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{formatSize(f.size)}</p>
                  <div className="mt-1.5 flex gap-1">
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyUrl(f.url)} title="Salin URL">
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button asChild size="icon" variant="ghost" className="h-6 w-6" title="Unduh">
                      <a href={f.url} download={f.name}><Download className="h-3 w-3" /></a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="truncate">{preview?.name}</DialogTitle>
            <DialogDescription>
              {preview && (
                <span className="flex items-center gap-2">
                  <Badge variant="secondary">{formatSize(preview.size)}</Badge>
                  <span>URL: {preview.url}</span>
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          {preview && (
            <div className="flex max-h-[60vh] items-center justify-center overflow-auto rounded-md bg-muted">
              {isImage(preview.name) ? (
                <img src={preview.url} alt={preview.name} className="max-h-[60vh] w-auto object-contain" />
              ) : (
                <div className="flex flex-col items-center gap-2 p-12 text-muted-foreground">
                  <File className="h-16 w-16" />
                  <p>Pratinjau tidak tersedia untuk file ini.</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => preview && copyUrl(preview.url)}>
              <Copy className="mr-2 h-4 w-4" /> Salin URL
            </Button>
            {preview && (
              <Button asChild className="bg-primary text-primary-foreground">
                <a href={preview.url} download={preview.name}>
                  <Download className="mr-2 h-4 w-4" /> Unduh
                </a>
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
