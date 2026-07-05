"use client";
import { useState, useMemo } from "react";
import { useFetch, useResource, AdminHeader, SearchInput, ConfirmDelete, ImageUploader, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { api, parseJSON } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, GraduationCap, Mail, Phone } from "lucide-react";
import { toast } from "sonner";

interface Guru {
  id: string;
  name: string;
  photo?: string | null;
  jabatan: string;
  mapel?: string | null;
  nip?: string | null;
  pendidikan?: string | null;
  pengalaman?: string | null;
  prestasi?: string | null;
  email?: string | null;
  phone?: string | null;
}

const emptyForm = {
  name: "", photo: "", jabatan: "", mapel: "", nip: "",
  pendidikan: "", pengalaman: "", prestasi: "", email: "", phone: "",
};

export default function GuruMgmt() {
  const { data, loading, reload } = useFetch<Guru[]>("/api/guru");
  const { create, update, remove, saving } = useResource<Guru>("/api/guru");

  const [q, setQ] = useState("");
  const [jabatanFilter, setJabatanFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Guru | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [delId, setDelId] = useState<string | null>(null);

  const jabatanOptions = useMemo(() => {
    const set = new Set<string>();
    (data || []).forEach((g) => g.jabatan && set.add(g.jabatan));
    return Array.from(set);
  }, [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((g) => {
      if (q && !g.name.toLowerCase().includes(q.toLowerCase())) return false;
      if (jabatanFilter !== "all" && g.jabatan !== jabatanFilter) return false;
      return true;
    });
  }, [data, q, jabatanFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (g: Guru) => {
    setEditing(g);
    const pendLines = parseJSON<string[]>(g.pendidikan, []);
    setForm({
      name: g.name, photo: g.photo || "", jabatan: g.jabatan, mapel: g.mapel || "",
      nip: g.nip || "", pendidikan: pendLines.join("\n"), pengalaman: g.pengalaman || "",
      prestasi: g.prestasi || "", email: g.email || "", phone: g.phone || "",
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.name.trim()) { toast.error("Nama wajib diisi"); return; }
    const pendLines = form.pendidikan.split("\n").map((s) => s.trim()).filter(Boolean);
    const body = {
      name: form.name.trim(),
      photo: form.photo || null,
      jabatan: form.jabatan.trim() || "Guru",
      mapel: form.mapel || null,
      nip: form.nip || null,
      pendidikan: JSON.stringify(pendLines),
      pengalaman: form.pengalaman || null,
      prestasi: form.prestasi || null,
      email: form.email || null,
      phone: form.phone || null,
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
        title="Manajemen Guru & Tenaga Kependidikan"
        description="Kelola data guru, kepala sekolah, dan staf sekolah."
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Data</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Cari nama guru..." className="sm:max-w-xs" />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={jabatanFilter === "all" ? "default" : "outline"} onClick={() => setJabatanFilter("all")}>Semua</Button>
          {jabatanOptions.map((j) => (
            <Button key={j} size="sm" variant={jabatanFilter === j ? "default" : "outline"} onClick={() => setJabatanFilter(j)}>{j}</Button>
          ))}
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={GraduationCap} title="Belum ada data guru" description="Tambahkan data guru pertama Anda." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => (
            <Card key={g.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {g.photo ? (
                      <img src={g.photo} alt={g.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <GraduationCap className="h-7 w-7" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-semibold">{g.name}</h3>
                    <Badge variant="secondary" className="mt-1">{g.jabatan}</Badge>
                    {g.mapel && <p className="mt-1 text-sm text-muted-foreground truncate">{g.mapel}</p>}
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  {g.email && <div className="flex items-center gap-1.5 truncate"><Mail className="h-3 w-3" />{g.email}</div>}
                  {g.phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{g.phone}</div>}
                </div>
                <div className="mt-3 flex justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(g)}><Pencil className="mr-1 h-3.5 w-3.5" />Edit</Button>
                  <Button size="sm" variant="outline" className="text-destructive" onClick={() => setDelId(g.id)}><Trash2 className="mr-1 h-3.5 w-3.5" />Hapus</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Data Guru" : "Tambah Data Guru"}</DialogTitle>
            <DialogDescription>Lengkapi informasi guru/tenaga kependidikan.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <ImageUploader value={form.photo || null} onChange={(v) => setForm({ ...form, photo: v || "" })} label="Foto" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Nama Lengkap *</Label>
                <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama lengkap" />
              </div>
              <div>
                <Label>Jabatan</Label>
                <Input value={form.jabatan} onChange={(e) => setForm({ ...form, jabatan: e.target.value })} placeholder="Kepala Sekolah / Guru Kelas / ..." />
              </div>
              <div>
                <Label>Mata Pelajaran</Label>
                <Input value={form.mapel} onChange={(e) => setForm({ ...form, mapel: e.target.value })} placeholder="Matematika, IPA, ..." />
              </div>
              <div>
                <Label>NIP</Label>
                <Input value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} placeholder="Nomor Induk Pegawai" />
              </div>
              <div>
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@sekolah.sch.id" />
              </div>
              <div>
                <Label>Telepon</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
              </div>
            </div>
            <div>
              <Label>Riwayat Pendidikan</Label>
              <Textarea
                value={form.pendidikan}
                onChange={(e) => setForm({ ...form, pendidikan: e.target.value })}
                placeholder={"S1 Pendidikan Guru SD\nS2 Manajemen Pendidikan"}
                rows={3}
              />
              <p className="mt-1 text-xs text-muted-foreground">Satu pendidikan per baris.</p>
            </div>
            <div>
              <Label>Pengalaman Mengajar</Label>
              <Textarea value={form.pengalaman} onChange={(e) => setForm({ ...form, pengalaman: e.target.value })} rows={3} placeholder="Pengalaman mengajar..." />
            </div>
            <div>
              <Label>Prestasi / Sertifikasi</Label>
              <Textarea value={form.prestasi} onChange={(e) => setForm({ ...form, prestasi: e.target.value })} rows={3} placeholder="Sertifikasi dan prestasi..." />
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
        title="Hapus data guru?"
        description="Data guru akan dihapus permanen."
      />
    </div>
  );
}
