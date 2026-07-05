"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { LucideIcon, Upload, X, Loader2, ImageIcon, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

// ---- Data fetching hook ----
export function useFetch<T>(path: string | null, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!path) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api<T>(path);
      setData(res);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    load();
  }, [path, ...deps]);

  return { data, loading, error, reload: load, setData };
}

// ---- Resource CRUD hook ----
export function useResource<T extends { id: string }>(basePath: string) {
  const [saving, setSaving] = useState(false);
  const create = async (body: any) => {
    setSaving(true);
    try {
      const res = await api<T>(basePath, {
        method: "POST",
        body: JSON.stringify(body),
      });
      toast.success("Data berhasil ditambahkan");
      return res;
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan");
      throw e;
    } finally {
      setSaving(false);
    }
  };
  const update = async (id: string, body: any) => {
    setSaving(true);
    try {
      const res = await api<T>(`${basePath}/${id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      });
      toast.success("Data berhasil diperbarui");
      return res;
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan");
      throw e;
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id: string) => {
    try {
      await api(`${basePath}/${id}`, { method: "DELETE" });
      toast.success("Data berhasil dihapus");
      return true;
    } catch (e: any) {
      toast.error(e.message || "Gagal menghapus");
      return false;
    }
  };
  return { create, update, remove, saving };
}

// ---- Upload helper ----
export async function uploadFile(file: File): Promise<{
  url: string;
  name: string;
  size: string;
  type: string;
}> {
  const fd = new FormData();
  fd.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  if (!res.ok) {
    const j = await res.json().catch(() => ({}));
    throw new Error(j.error || "Upload gagal");
  }
  return res.json();
}

// ---- Admin page header ----
export function AdminHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

// ---- Search input ----
export function SearchInput({
  value,
  onChange,
  placeholder = "Cari...",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn("max-w-xs", className)}
    />
  );
}

// ---- Confirm delete dialog ----
export function ConfirmDelete({
  open,
  onOpenChange,
  onConfirm,
  title = "Hapus data ini?",
  description = "Tindakan ini tidak dapat dibatalkan.",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  title?: string;
  description?: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Batal</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Hapus
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ---- Status badge ----
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    draft: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    scheduled: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
    penting: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    normal: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
  return (
    <Badge variant="secondary" className={cn("font-medium", map[status] || map.normal)}>
      {status}
    </Badge>
  );
}

// ---- Image uploader ----
export function ImageUploader({
  value,
  onChange,
  label = "Gambar",
}: {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const handle = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      onChange(res.url);
      toast.success("Gambar terunggah");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg border bg-muted">
          {value ? (
            <>
              <img src={value} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => onChange(null)}
                className="absolute right-1 top-1 rounded-full bg-background/80 p-1 hover:bg-background"
              >
                <X className="h-3 w-3" />
              </button>
            </>
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
        </div>
        <div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm font-medium hover:bg-accent">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Mengunggah..." : "Pilih Gambar"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handle(e.target.files?.[0])}
            />
          </label>
          <p className="mt-1 text-xs text-muted-foreground">atau tempel URL gambar</p>
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value || null)}
            placeholder="https://..."
            className="mt-1 h-8 text-xs"
          />
        </div>
      </div>
    </div>
  );
}

// ---- Multiple image uploader ----
export function MultiImageUploader({
  value,
  onChange,
  label = "Galeri Gambar",
}: {
  value: string[];
  onChange: (urls: string[]) => void;
  label?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const add = async (files: FileList) => {
    setUploading(true);
    try {
      const urls = [...value];
      for (const f of Array.from(files)) {
        const res = await uploadFile(f);
        urls.push(res.url);
      }
      onChange(urls);
      toast.success("Gambar terunggah");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {value.map((url, i) => (
          <div key={i} className="relative aspect-square overflow-hidden rounded-lg border bg-muted">
            <img src={url} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, idx) => idx !== i))}
              className="absolute right-1 top-1 rounded-full bg-background/80 p-1 hover:bg-background"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed bg-muted/30 hover:bg-muted/60">
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          ) : (
            <Upload className="h-6 w-6 text-muted-foreground" />
          )}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && add(e.target.files)}
          />
        </label>
      </div>
    </div>
  );
}

// ---- File uploader ----
export function FileUploader({
  value,
  onChange,
  label = "File",
  accept,
}: {
  value?: { url: string; name?: string; size?: string; type?: string } | null;
  onChange: (v: { url: string; name?: string; size?: string; type?: string } | null) => void;
  label?: string;
  accept?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const handle = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      onChange({ url: res.url, name: res.name, size: res.size, type: res.type });
      toast.success("File terunggah");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm font-medium hover:bg-accent">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {uploading ? "Mengunggah..." : "Pilih File"}
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => handle(e.target.files?.[0])}
          />
        </label>
        {value?.url && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileText className="h-4 w-4" />
            <span className="truncate max-w-[200px]">{value.name || value.url}</span>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-destructive hover:underline"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ---- Table skeleton ----
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

// ---- Empty state ----
export function AdminEmpty({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}
