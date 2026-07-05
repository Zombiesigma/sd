"use client";
import { useState, useMemo } from "react";
import { useFetch, useResource, AdminHeader, ConfirmDelete, ImageUploader, MultiImageUploader, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, Images, Video, X, Link2 } from "lucide-react";
import { toast } from "sonner";

interface Galeri {
  id: string;
  title: string;
  type: string;
  description?: string | null;
  cover?: string | null;
  items: string;
}

const emptyForm = {
  title: "", type: "foto", description: "", cover: "", items: [] as string[],
};

export default function GaleriMgmt() {
  const { data, loading, reload } = useFetch<Galeri[]>("/api/galeri");
  const { create, update, remove, saving } = useResource<Galeri>("/api/galeri");

  const [typeFilter, setTypeFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Galeri | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [videoUrl, setVideoUrl] = useState("");
  const [delId, setDelId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((g) => typeFilter === "all" || g.type === typeFilter);
  }, [data, typeFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setVideoUrl("");
    setDialogOpen(true);
  };

  const openEdit = (g: Galeri) => {
    setEditing(g);
    let items: string[] = [];
    try { items = JSON.parse(g.items); } catch { items = []; }
    setForm({ title: g.title, type: g.type, description: g.description || "", cover: g.cover || "", items });
    setVideoUrl("");
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) { toast.error("Judul wajib diisi"); return; }
    if (form.type === "foto" && form.items.length === 0) {
      toast.error("Tambahkan minimal satu foto"); return;
    }
    const body = {
      title: form.title.trim(),
      type: form.type,
      description: form.description || null,
      cover: form.cover || null,
      items: JSON.stringify(form.items),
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

  return (
    <div>
      <AdminHeader
        title="Manajemen Galeri"
        description="Kelola album foto dan video kegiatan sekolah."
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Album</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { v: "all", l: "Semua" },
          { v: "foto", l: "Foto" },
          { v: "video", l: "Video" },
        ].map((t) => (
          <Button key={t.v} size="sm" variant={typeFilter === t.v ? "default" : "outline"} onClick={() => setTypeFilter(t.v)}>{t.l}</Button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={3} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={Images} title="Belum ada album" description="Tambahkan album galeri pertama Anda." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => {
            let count = 0;
            try { count = JSON.parse(g.items).length; } catch { count = 0; }
            return (
              <Card key={g.id} className="overflow-hidden">
                <div className="relative aspect-video bg-muted">
                  {g.cover ? (
                    <img src={g.cover} alt={g.title} className="h-full w-full object-cover" />
                  ) : g.type === "video" ? (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground"><Video className="h-10 w-10" /></div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground"><Images className="h-10 w-10" /></div>
                  )}
                  <div className="absolute left-2 top-2">
                    <Badge variant="secondary" className="bg-background/90 capitalize">{g.type}</Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <h3 className="truncate font-semibold">{g.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{count} item</p>
                  <div className="mt-3 flex justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(g)}><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Button>
                    <Button size="sm" variant="outline" className="text-destructive" onClick={() => setDelId(g.id)}><Trash2 className="mr-1 h-3.5 w-3.5" />Hapus</Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Album" : "Tambah Album Galeri"}</DialogTitle>
            <DialogDescription>Lengkapi informasi album.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Judul Album *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Kegiatan Class Meeting" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Tipe</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v, items: [] })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="foto">Foto</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Deskripsi singkat album..." />
            </div>
            <ImageUploader value={form.cover || null} onChange={(v) => setForm({ ...form, cover: v || "" })} label="Cover Album" />

            {form.type === "foto" ? (
              <MultiImageUploader value={form.items} onChange={(v) => setForm({ ...form, items: v })} label="Foto Album" />
            ) : (
              <div className="space-y-2">
                <Label>URL Video</Label>
                <div className="flex gap-2">
                  <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                  <Button type="button" variant="outline" onClick={() => {
                    if (!videoUrl.trim()) return;
                    setForm({ ...form, items: [...form.items, videoUrl.trim()] });
                    setVideoUrl("");
                  }}><Link2 className="mr-1 h-4 w-4" />Tambah</Button>
                </div>
                <div className="space-y-2">
                  {form.items.map((url, i) => (
                    <div key={i} className="flex items-center gap-2 rounded-md border p-2 text-sm">
                      <Video className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="truncate flex-1">{url}</span>
                      <button type="button" onClick={() => setForm({ ...form, items: form.items.filter((_, idx) => idx !== i) })} className="text-destructive">
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {form.items.length === 0 && (
                    <p className="text-xs text-muted-foreground">Belum ada video ditambahkan.</p>
                  )}
                </div>
              </div>
            )}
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
        title="Hapus album galeri?"
      />
    </div>
  );
}
