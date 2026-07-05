"use client";
import { useState, useMemo } from "react";
import { useFetch, useResource, AdminHeader, SearchInput, ConfirmDelete, FileUploader, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, FileText, ChevronDown, FolderPlus, Folder } from "lucide-react";
import { toast } from "sonner";

interface Kategori {
  id: string;
  name: string;
  _count?: { dokumen: number };
}
interface Dokumen {
  id: string;
  title: string;
  deskripsi?: string | null;
  categoryId?: string | null;
  category?: Kategori | null;
  fileUrl: string;
  fileName?: string | null;
  fileSize?: string | null;
  fileType?: string | null;
  downloads: number;
}

const emptyForm = {
  title: "", deskripsi: "", categoryId: "",
  file: null as { url: string; name?: string; size?: string; type?: string } | null,
};

export default function DokumenMgmt() {
  const [catReloadKey, setCatReloadKey] = useState(0);
  const { data, loading, reload } = useFetch<Dokumen[]>("/api/dokumen");
  const { data: kategori, reload: reloadKategori } = useFetch<Kategori[]>(
    "/api/kategori-dokumen",
    [catReloadKey]
  );
  const { create, update, remove, saving } = useResource<Dokumen>("/api/dokumen");

  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Dokumen | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [delId, setDelId] = useState<string | null>(null);

  const [catOpen, setCatOpen] = useState(false);
  const [newCat, setNewCat] = useState("");
  const [catSaving, setCatSaving] = useState(false);

  const reloadAll = () => {
    reload();
    reloadKategori();
  };

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.filter((d) => {
      if (q && !d.title.toLowerCase().includes(q.toLowerCase())) return false;
      if (catFilter !== "all" && d.categoryId !== catFilter) return false;
      return true;
    });
  }, [data, q, catFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  };

  const openEdit = (d: Dokumen) => {
    setEditing(d);
    setForm({
      title: d.title,
      deskripsi: d.deskripsi || "",
      categoryId: d.categoryId || "",
      file: d.fileUrl ? { url: d.fileUrl, name: d.fileName || undefined, size: d.fileSize || undefined, type: d.fileType || undefined } : null,
    });
    setDialogOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) { toast.error("Judul wajib diisi"); return; }
    if (!form.file?.url) { toast.error("File wajib diunggah"); return; }
    const body = {
      title: form.title.trim(),
      deskripsi: form.deskripsi || null,
      categoryId: form.categoryId || null,
      fileUrl: form.file.url,
      fileName: form.file.name || null,
      fileSize: form.file.size || null,
      fileType: form.file.type || null,
    };
    try {
      if (editing) await update(editing.id, body);
      else await create(body);
      setDialogOpen(false);
      reloadAll();
    } catch { /* handled */ }
  };

  const confirmDelete = async () => {
    if (!delId) return;
    const ok = await remove(delId);
    if (ok) { reloadAll(); setDelId(null); }
  };

  const addKategori = async () => {
    if (!newCat.trim()) return;
    setCatSaving(true);
    try {
      await api("/api/kategori-dokumen", { method: "POST", body: JSON.stringify({ name: newCat.trim() }) });
      toast.success("Kategori ditambahkan");
      setNewCat("");
      setCatReloadKey((k) => k + 1);
    } catch (e: any) {
      toast.error(e.message || "Gagal menambah kategori");
    } finally {
      setCatSaving(false);
    }
  };

  const deleteKategori = async (id: string) => {
    try {
      await api(`/api/kategori-dokumen/${id}`, { method: "DELETE" });
      toast.success("Kategori dihapus");
      setCatReloadKey((k) => k + 1);
    } catch (e: any) {
      toast.error(e.message || "Gagal menghapus kategori");
    }
  };

  return (
    <div>
      <AdminHeader
        title="Manajemen Dokumen"
        description="Kelola dokumen unduhan dan kategori dokumen."
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Dokumen</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Cari dokumen..." />
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-full sm:w-56"><SelectValue placeholder="Semua Kategori" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {(kategori || []).map((k) => (
              <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Collapsible open={catOpen} onOpenChange={setCatOpen} className="mb-4">
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-accent/40 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Folder className="h-5 w-5 text-primary" />
                  <div>
                    <CardTitle className="text-base">Kelola Kategori Dokumen</CardTitle>
                    <CardDescription>{(kategori || []).length} kategori terdaftar</CardDescription>
                  </div>
                </div>
                <ChevronDown className={`h-4 w-4 transition-transform ${catOpen ? "rotate-180" : ""}`} />
              </div>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="border-t pt-4">
              <div className="mb-4 flex gap-2">
                <Input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Nama kategori baru..." onKeyDown={(e) => e.key === "Enter" && addKategori()} />
                <Button onClick={addKategori} disabled={catSaving} className="bg-primary text-primary-foreground">
                  <FolderPlus className="mr-1 h-4 w-4" />Tambah
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(kategori || []).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Belum ada kategori.</p>
                ) : (
                  (kategori || []).map((k) => (
                    <Badge key={k.id} variant="secondary" className="gap-1.5 py-1.5 pl-3 pr-1">
                      {k.name}
                      <span className="text-xs text-muted-foreground">({k._count?.dokumen || 0})</span>
                      <button onClick={() => deleteKategori(k.id)} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5">
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </button>
                    </Badge>
                  ))
                )}
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : filtered.length === 0 ? (
        <AdminEmpty icon={FileText} title="Belum ada dokumen" description="Unggah dokumen pertama untuk diunduh pengunjung." />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Judul</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>File</TableHead>
                <TableHead>Ukuran</TableHead>
                <TableHead>Downloads</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-medium max-w-[260px] truncate">{d.title}</TableCell>
                  <TableCell>{d.category ? <Badge variant="outline">{d.category.name}</Badge> : <span className="text-muted-foreground">-</span>}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-muted-foreground">{d.fileName || d.fileUrl}</TableCell>
                  <TableCell className="text-muted-foreground">{d.fileSize || "-"}</TableCell>
                  <TableCell>{d.downloads}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(d)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDelId(d.id)}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Dokumen" : "Tambah Dokumen"}</DialogTitle>
            <DialogDescription>Unggah file dan lengkapi informasi dokumen.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Judul *</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Panduan PPDB 2024" />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={form.deskripsi} onChange={(e) => setForm({ ...form, deskripsi: e.target.value })} rows={2} />
            </div>
            <div>
              <Label>Kategori</Label>
              <Select value={form.categoryId || "none"} onValueChange={(v) => setForm({ ...form, categoryId: v === "none" ? "" : v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Tanpa kategori" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Tanpa kategori</SelectItem>
                  {(kategori || []).map((k) => (
                    <SelectItem key={k.id} value={k.id}>{k.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <FileUploader
              value={form.file}
              onChange={(v) => setForm({ ...form, file: v })}
              label="File *"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar"
            />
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
        title="Hapus dokumen?"
      />
    </div>
  );
}
