"use client";
import { useState } from "react";
import { useFetch, useResource, AdminHeader, ConfirmDelete, ImageUploader, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Image as ImageIcon, ArrowUp, ArrowDown } from "lucide-react";
import { toast } from "sonner";

interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  image: string;
  link?: string | null;
  order: number;
  active: boolean;
}

const emptyForm = {
  title: "", subtitle: "", image: "", link: "", order: 0, active: true,
};

export default function BannerMgmt() {
  const { data, loading, reload } = useFetch<Banner[]>("/api/banner?all=true");
  const { create, update, remove, saving } = useResource<Banner>("/api/banner");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [delId, setDelId] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);

  const sorted = (data || []).slice().sort((a, b) => a.order - b.order);

  const openCreate = () => {
    setEditing(null);
    const nextOrder = (data || []).length;
    setForm({ ...emptyForm, order: nextOrder });
    setDialogOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setForm({
      title: b.title, subtitle: b.subtitle || "", image: b.image,
      link: b.link || "", order: b.order, active: b.active,
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) { toast.error("Judul wajib diisi"); return; }
    if (!form.image) { toast.error("Gambar wajib diisi"); return; }
    const body = {
      title: form.title.trim(),
      subtitle: form.subtitle || null,
      image: form.image,
      link: form.link || null,
      order: Number(form.order) || 0,
      active: form.active,
    };
    try {
      if (editing) await update(editing.id, body);
      else await create(body);
      setDialogOpen(false);
      reload();
    } catch { /* handled */ }
  };

  const confirmDelete = async () => {
    if (!delId) return;
    const ok = await remove(delId);
    if (ok) { reload(); setDelId(null); }
  };

  const move = async (b: Banner, dir: -1 | 1) => {
    const arr = sorted;
    const idx = arr.findIndex((x) => x.id === b.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= arr.length) return;
    const other = arr[swapIdx];
    setReordering(true);
    try {
      await Promise.all([
        update(b.id, { ...b, order: other.order }),
        update(other.id, { ...other, order: b.order }),
      ]);
      reload();
    } catch { /* handled */ } finally {
      setReordering(false);
    }
  };

  return (
    <div>
      <AdminHeader
        title="Manajemen Banner"
        description="Kelola banner hero yang tampil di halaman beranda."
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Banner</Button>}
      />

      {loading ? (
        <TableSkeleton rows={3} />
      ) : sorted.length === 0 ? (
        <AdminEmpty icon={ImageIcon} title="Belum ada banner" description="Tambahkan banner pertama untuk beranda." />
      ) : (
        <div className="space-y-3">
          {sorted.map((b, i) => (
            <Card key={b.id}>
              <CardContent className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                <div className="h-20 w-full max-w-[160px] shrink-0 overflow-hidden rounded-md bg-muted">
                  {b.image ? (
                    <img src={b.image} alt={b.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-muted-foreground">#{b.order + 1}</span>
                    {b.active ? (
                      <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Aktif</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">Nonaktif</Badge>
                    )}
                  </div>
                  <h3 className="mt-1 truncate font-semibold">{b.title}</h3>
                  {b.subtitle && <p className="truncate text-sm text-muted-foreground">{b.subtitle}</p>}
                  {b.link && <p className="mt-0.5 truncate text-xs text-muted-foreground">→ {b.link}</p>}
                </div>
                <div className="flex items-center gap-1">
                  <div className="mr-1 flex flex-col">
                    <Button size="icon" variant="ghost" className="h-7 w-7" disabled={reordering || i === 0} onClick={() => move(b, -1)}><ArrowUp className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7" disabled={reordering || i === sorted.length - 1} onClick={() => move(b, 1)}><ArrowDown className="h-4 w-4" /></Button>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => openEdit(b)}><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Button>
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => setDelId(b.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Banner" : "Tambah Banner"}</DialogTitle>
            <DialogDescription>Banner hero beranda.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Judul *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Selamat Datang" />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Deskripsi singkat..." />
            </div>
            <ImageUploader value={form.image || null} onChange={(v) => setForm({ ...form, image: v || "" })} label="Gambar *" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Link</Label>
                <Input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="ppdb atau URL" />
              </div>
              <div>
                <Label>Urutan</Label>
                <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <Label>Aktif</Label>
                <p className="text-xs text-muted-foreground">Tampilkan banner di beranda</p>
              </div>
              <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
            <Button onClick={submit} disabled={saving} className="bg-primary text-primary-foreground">
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        onConfirm={confirmDelete}
        title="Hapus banner?"
      />
    </div>
  );
}
