"use client";
import { useMemo, useState } from "react";
import {
  Megaphone,
  Plus,
  Pencil,
  Trash2,
  Search,
  Loader2,
  Save,
  AlertCircle,
  Paperclip,
} from "lucide-react";
import {
  useFetch,
  useResource,
  AdminHeader,
  ConfirmDelete,
  StatusBadge,
  FileUploader,
  TableSkeleton,
  AdminEmpty,
} from "./shared";
import { formatDate } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Pengumuman = {
  id: string;
  title: string;
  content: string;
  attachment: string | null;
  fileName: string | null;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type FormState = {
  id?: string;
  title: string;
  content: string;
  attachment: { url: string; name?: string; size?: string; type?: string } | null;
  priority: string;
  status: string;
};

const EMPTY_FORM: FormState = {
  title: "",
  content: "",
  attachment: null,
  priority: "normal",
  status: "published",
};

export default function PengumumanMgmt() {
  const { data: items, loading, error, reload, setData } = useFetch<Pengumuman[]>(
    "/api/pengumuman"
  );
  const { create, update, remove, saving } = useResource<Pengumuman>("/api/pengumuman");

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (!items) return [];
    return items.filter((p) => {
      if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (priorityFilter !== "all" && p.priority !== priorityFilter) return false;
      return true;
    });
  }, [items, search, priorityFilter]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (p: Pengumuman) => {
    setForm({
      id: p.id,
      title: p.title,
      content: p.content,
      attachment: p.attachment
        ? { url: p.attachment, name: p.fileName || undefined }
        : null,
      priority: p.priority,
      status: p.status,
    });
    setDialogOpen(true);
  };

  const buildBody = () => ({
    title: form.title.trim(),
    content: form.content,
    attachment: form.attachment?.url || null,
    fileName: form.attachment?.name || null,
    priority: form.priority,
    status: form.status,
  });

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }
    try {
      const body = buildBody();
      if (form.id) {
        const updated = await update(form.id, body);
        setData((prev) =>
          prev ? prev.map((p) => (p.id === updated.id ? updated : p)) : prev
        );
      } else {
        const created = await create(body);
        setData((prev) => (prev ? [created, ...prev] : [created]));
      }
      setDialogOpen(false);
      reload();
    } catch {
      /* toast already */
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const ok = await remove(deleteId);
    setDeleting(false);
    if (ok) {
      setData((prev) => prev?.filter((p) => p.id !== deleteId) || prev);
      reload();
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <AdminHeader
        title="Manajemen Pengumuman"
        description="Kelola pengumuman untuk warga sekolah dan publik."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Tambah Pengumuman
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari pengumuman..."
            className="pl-9"
          />
        </div>
        <Tabs value={priorityFilter} onValueChange={setPriorityFilter}>
          <TabsList>
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="penting">Penting</TabsTrigger>
            <TabsTrigger value="normal">Normal</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={6} />
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-destructive">
            Gagal memuat pengumuman: {error}
          </div>
        ) : filtered.length === 0 ? (
          <AdminEmpty
            icon={Megaphone}
            title="Belum ada pengumuman"
            description="Klik 'Tambah Pengumuman' untuk membuat pengumuman baru."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Judul</TableHead>
                <TableHead>Prioritas</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Lampiran</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="pr-4 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="pl-4 max-w-[320px]">
                    <p className="truncate font-medium">{p.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {p.content.replace(/<[^>]+>/g, "").slice(0, 80) || "—"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={p.priority} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={p.status} />
                  </TableCell>
                  <TableCell>
                    {p.attachment ? (
                      <a
                        href={p.attachment}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        <Paperclip className="h-3 w-3" />
                        {p.fileName || "Lampiran"}
                      </a>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(p.createdAt, { day: "numeric", month: "short", year: "numeric" })}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(p)}
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteId(p.id)}
                        aria-label="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {filtered.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Menampilkan {filtered.length} dari {items?.length || 0} pengumuman.
        </p>
      )}

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-hidden p-0 sm:max-w-2xl">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle>{form.id ? "Edit Pengumuman" : "Tambah Pengumuman"}</DialogTitle>
            <DialogDescription>
              Pengumuman akan tampil di halaman publik situs sekolah.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[calc(92vh-180px)] overflow-y-auto px-6 py-5">
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="p-title">
                  Judul <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="p-title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Judul pengumuman"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="p-content">Konten Pengumuman</Label>
                <Textarea
                  id="p-content"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Tulis isi pengumuman..."
                  rows={8}
                />
              </div>

              <FileUploader
                label="Lampiran (opsional)"
                value={form.attachment}
                onChange={(v) => setForm({ ...form, attachment: v })}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Prioritas</Label>
                  <Select
                    value={form.priority}
                    onValueChange={(v) => setForm({ ...form, priority: v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="penting">Penting</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.priority === "penting" && (
                    <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                      <AlertCircle className="h-3 w-3" />
                      Pengumuman penting akan ditandai di halaman publik.
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => setForm({ ...form, status: v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t bg-muted/30 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button onClick={handleSave} disabled={saving || !form.title.trim()}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus pengumuman ini?"
        description="Pengumuman akan dihapus permanen dan tidak dapat dikembalikan."
      />
      {deleting && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg border bg-background px-4 py-2 shadow-lg">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm">Menghapus...</span>
        </div>
      )}
    </div>
  );
}
