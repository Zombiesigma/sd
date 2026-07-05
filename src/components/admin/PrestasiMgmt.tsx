"use client";
import { useState, useMemo } from "react";
import { useFetch, useResource, AdminHeader, ConfirmDelete, MultiImageUploader, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";

interface Prestasi {
  id: string;
  title: string;
  type: string;
  level?: string | null;
  year: string;
  description?: string | null;
  dokumentasi?: string | null;
}

const emptyForm = {
  title: "", type: "siswa", level: "kecamatan", year: String(new Date().getFullYear),
  description: "", dokumentasi: [] as string[],
};

const typeLabel: Record<string, string> = { siswa: "Siswa", guru: "Guru", sekolah: "Sekolah" };
const typeColor: Record<string, string> = {
  siswa: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  guru: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  sekolah: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
};

export default function PrestasiMgmt() {
  const { data, loading, reload } = useFetch<Prestasi[]>("/api/prestasi");
  const { create, update, remove, saving } = useResource<Prestasi>("/api/prestasi");

  const [typeFilter, setTypeFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Prestasi | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [delId, setDelId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((p) => typeFilter === "all" || p.type === typeFilter);
  }, [data, typeFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, year: String(new Date().getFullYear()) });
    setDialogOpen(true);
  };

  const openEdit = (p: Prestasi) => {
    setEditing(p);
    let docs: string[] = [];
    try { docs = p.dokumentasi ? JSON.parse(p.dokumentasi) : []; } catch { docs = []; }
    setForm({
      title: p.title, type: p.type, level: p.level || "kecamatan", year: p.year,
      description: p.description || "", dokumentasi: docs,
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) { toast.error("Judul wajib diisi"); return; }
    const body = {
      title: form.title.trim(),
      type: form.type,
      level: form.level,
      year: form.year.trim(),
      description: form.description || null,
      dokumentasi: JSON.stringify(form.dokumentasi),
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
        title="Manajemen Prestasi"
        description="Kelola daftar prestasi siswa, guru, dan sekolah."
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Prestasi</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {[
          { v: "all", l: "Semua" },
          { v: "siswa", l: "Siswa" },
          { v: "guru", l: "Guru" },
          { v: "sekolah", l: "Sekolah" },
        ].map((t) => (
          <Button key={t.v} size="sm" variant={typeFilter === t.v ? "default" : "outline"} onClick={() => setTypeFilter(t.v)}>{t.l}</Button>
        ))}
      </div>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={Trophy} title="Belum ada prestasi" description="Tambahkan prestasi untuk ditampilkan di situs publik." />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Tipe</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Tahun</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={typeColor[p.type]}>{typeLabel[p.type] || p.type}</Badge>
                  </TableCell>
                  <TableCell className="capitalize">{p.level || "-"}</TableCell>
                  <TableCell>{p.year}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDelId(p.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Prestasi" : "Tambah Prestasi"}</DialogTitle>
            <DialogDescription>Isi data prestasi dengan lengkap.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Judul Prestasi *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Juara 1 Lomba Cerdas Cermat" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label>Tipe</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="siswa">Siswa</SelectItem>
                    <SelectItem value="guru">Guru</SelectItem>
                    <SelectItem value="sekolah">Sekolah</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Level</Label>
                <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kecamatan">Kecamatan</SelectItem>
                    <SelectItem value="kabupaten">Kabupaten</SelectItem>
                    <SelectItem value="provinsi">Provinsi</SelectItem>
                    <SelectItem value="nasional">Nasional</SelectItem>
                    <SelectItem value="internasional">Internasional</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tahun</Label>
                <Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} placeholder="2024" />
              </div>
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Deskripsi prestasi..." />
            </div>
            <MultiImageUploader value={form.dokumentasi} onChange={(v) => setForm({ ...form, dokumentasi: v })} label="Dokumentasi Foto" />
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
        title="Hapus prestasi?"
      />
    </div>
  );
}
