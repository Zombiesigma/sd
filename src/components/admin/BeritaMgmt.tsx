"use client";
import { useMemo, useState } from "react";
import {
  Newspaper,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Search,
  Loader2,
  Save,
  Send,
  Image as ImageIcon,
} from "lucide-react";
import {
  useFetch,
  useResource,
  AdminHeader,
  ConfirmDelete,
  StatusBadge,
  ImageUploader,
  MultiImageUploader,
  TableSkeleton,
  AdminEmpty,
} from "./shared";
import { formatDate, slugify, parseJSON } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Kategori = { id: string; name: string; slug: string; _count?: { berita: number } };

type Berita = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail: string | null;
  images: string | null;
  categoryId: string | null;
  tags: string | null;
  status: string;
  scheduledAt: string | null;
  views: number;
  seoTitle: string | null;
  seoDesc: string | null;
  author: string | null;
  createdAt: string;
  updatedAt: string;
  category: Kategori | null;
};

type FormState = {
  id?: string;
  title: string;
  slugOverride: string | null; // null = auto from title
  excerpt: string;
  content: string;
  thumbnail: string | null;
  images: string[];
  categoryId: string;
  tags: string;
  status: string;
  scheduledAt: string;
  seoTitle: string;
  seoDesc: string;
};

const EMPTY_FORM: FormState = {
  title: "",
  slugOverride: null,
  excerpt: "",
  content: "",
  thumbnail: null,
  images: [],
  categoryId: "",
  tags: "",
  status: "draft",
  scheduledAt: "",
  seoTitle: "",
  seoDesc: "",
};

export default function BeritaMgmt() {
  const { data: berita, loading, error, reload, setData } = useFetch<Berita[]>("/api/berita");
  const { data: kategori } = useFetch<Kategori[]>("/api/kategori-berita");
  const { create, update, remove, saving } = useResource<Berita>("/api/berita");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Derived slug: if user has not manually edited slug, auto-generate from title
  const slugValue = useMemo(
    () => (form.slugOverride !== null ? form.slugOverride : slugify(form.title)),
    [form.slugOverride, form.title]
  );

  // Filtered list (client-side)
  const filtered = useMemo(() => {
    if (!berita) return [];
    return berita.filter((b) => {
      if (search && !b.title.toLowerCase().includes(search.toLowerCase())) return false;
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (categoryFilter !== "all" && b.categoryId !== categoryFilter) return false;
      return true;
    });
  }, [berita, search, statusFilter, categoryFilter]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (b: Berita) => {
    const imgs = parseJSON<string[]>(b.images, []);
    setForm({
      id: b.id,
      title: b.title,
      slugOverride: b.slug,
      excerpt: b.excerpt || "",
      content: b.content || "",
      thumbnail: b.thumbnail || null,
      images: imgs,
      categoryId: b.categoryId || "",
      tags: b.tags || "",
      status: b.status,
      scheduledAt: b.scheduledAt ? new Date(b.scheduledAt).toISOString().slice(0, 16) : "",
      seoTitle: b.seoTitle || "",
      seoDesc: b.seoDesc || "",
    });
    setDialogOpen(true);
  };

  const buildBody = (overrideStatus?: string) => ({
    title: form.title.trim(),
    slug: slugValue.trim() || slugify(form.title),
    excerpt: form.excerpt.trim() || null,
    content: form.content,
    thumbnail: form.thumbnail,
    images: form.images,
    categoryId: form.categoryId || null,
    tags: form.tags.trim() || null,
    status: overrideStatus || form.status,
    scheduledAt: form.status === "scheduled" && form.scheduledAt ? form.scheduledAt : null,
    seoTitle: form.seoTitle.trim() || null,
    seoDesc: form.seoDesc.trim() || null,
  });

  const handleSave = async (overrideStatus?: string) => {
    if (!form.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }
    try {
      const body = buildBody(overrideStatus);
      if (form.id) {
        const updated = await update(form.id, body);
        setData((prev) =>
          prev ? prev.map((b) => (b.id === updated.id ? updated : b)) : prev
        );
      } else {
        const created = await create(body);
        setData((prev) => (prev ? [created, ...prev] : [created]));
      }
      setDialogOpen(false);
      reload();
    } catch {
      /* toast already in hook */
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const ok = await remove(deleteId);
    setDeleting(false);
    if (ok) {
      setData((prev) => prev?.filter((b) => b.id !== deleteId) || prev);
      reload();
    }
    setDeleteId(null);
  };

  return (
    <div className="space-y-5">
      <AdminHeader
        title="Manajemen Berita"
        description="Kelola seluruh artikel berita sekolah."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Tambah Berita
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
            placeholder="Cari berita..."
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tabs value={statusFilter} onValueChange={setStatusFilter}>
            <TabsList>
              <TabsTrigger value="all">Semua</TabsTrigger>
              <TabsTrigger value="published">Published</TabsTrigger>
              <TabsTrigger value="draft">Draft</TabsTrigger>
              <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
            </TabsList>
          </Tabs>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Semua Kategori" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Kategori</SelectItem>
              {kategori?.map((k) => (
                <SelectItem key={k.id} value={k.id}>
                  {k.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card">
        {loading ? (
          <div className="p-4">
            <TableSkeleton rows={6} />
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm text-destructive">
            Gagal memuat berita: {error}
          </div>
        ) : filtered.length === 0 ? (
          <AdminEmpty
            icon={Newspaper}
            title="Belum ada berita"
            description="Klik 'Tambah Berita' untuk membuat artikel pertama."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4 w-[80px]">Thumbnail</TableHead>
                <TableHead>Judul</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead className="pr-4 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="pl-4">
                    <div className="h-12 w-16 overflow-hidden rounded-md border bg-muted">
                      {b.thumbnail ? (
                        <img src={b.thumbnail} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ImageIcon className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[280px]">
                    <p className="truncate font-medium">{b.title}</p>
                    {b.author && (
                      <p className="truncate text-xs text-muted-foreground">oleh {b.author}</p>
                    )}
                  </TableCell>
                  <TableCell>
                    {b.category ? (
                      <Badge variant="outline">{b.category.name}</Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={b.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Eye className="h-3.5 w-3.5" />
                      {b.views}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDate(b.createdAt, { day: "numeric", month: "short", year: "numeric" })}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(b)}
                        aria-label="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteId(b.id)}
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
          Menampilkan {filtered.length} dari {berita?.length || 0} berita.
        </p>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[92vh] overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="border-b px-6 py-4">
            <DialogTitle>{form.id ? "Edit Berita" : "Tambah Berita"}</DialogTitle>
            <DialogDescription>
              Isi informasi berita dengan lengkap. Field bertanda * wajib diisi.
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[calc(92vh-160px)]">
            <div className="space-y-5 px-6 py-5">
              {/* Title + slug */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="b-title">
                    Judul <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="b-title"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Judul berita"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="b-slug">Slug (URL)</Label>
                  <Input
                    id="b-slug"
                    value={slugValue}
                    onChange={(e) => setForm({ ...form, slugOverride: e.target.value })}
                    placeholder="otomatis-dari-judul"
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    {form.slugOverride === null
                      ? "Slug dibuat otomatis dari judul. Ketik untuk mengubah manual."
                      : "Slug diatur manual."}
                  </p>
                </div>
              </div>

              {/* Excerpt */}
              <div className="space-y-2">
                <Label htmlFor="b-excerpt">Excerpt / Ringkasan</Label>
                <Textarea
                  id="b-excerpt"
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Ringkasan singkat berita (tampil di daftar berita)"
                  rows={2}
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="b-content">Konten</Label>
                <Textarea
                  id="b-content"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Tulis konten lengkap berita di sini..."
                  rows={8}
                  className="font-mono text-sm"
                />
              </div>

              {/* Thumbnail + images */}
              <ImageUploader
                label="Thumbnail"
                value={form.thumbnail}
                onChange={(url) => setForm({ ...form, thumbnail: url })}
              />
              <MultiImageUploader
                label="Gambar Tambahan di Konten"
                value={form.images}
                onChange={(urls) => setForm({ ...form, images: urls })}
              />

              {/* Category + tags */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Kategori</Label>
                  <Select
                    value={form.categoryId || "none"}
                    onValueChange={(v) => setForm({ ...form, categoryId: v === "none" ? "" : v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih kategori" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">— Tanpa Kategori —</SelectItem>
                      {kategori?.map((k) => (
                        <SelectItem key={k.id} value={k.id}>
                          {k.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-tags">Tags (pisahkan dengan koma)</Label>
                  <Input
                    id="b-tags"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="akademik, lomba, prestasi"
                  />
                </div>
              </div>

              {/* Status + scheduled */}
              <div className="grid gap-4 sm:grid-cols-2">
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
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {form.status === "scheduled" && (
                  <div className="space-y-2">
                    <Label htmlFor="b-scheduled">Jadwal Publish</Label>
                    <Input
                      id="b-scheduled"
                      type="datetime-local"
                      value={form.scheduledAt}
                      onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                    />
                  </div>
                )}
              </div>

              {/* SEO */}
              <div className="space-y-3 rounded-lg border bg-muted/30 p-4">
                <p className="text-sm font-semibold">Pengaturan SEO</p>
                <div className="space-y-2">
                  <Label htmlFor="b-seo-title">SEO Title</Label>
                  <Input
                    id="b-seo-title"
                    value={form.seoTitle}
                    onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                    placeholder="Judul untuk search engine (kosongkan untuk pakai judul)"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="b-seo-desc">SEO Deskripsi</Label>
                  <Textarea
                    id="b-seo-desc"
                    value={form.seoDesc}
                    onChange={(e) => setForm({ ...form, seoDesc: e.target.value })}
                    placeholder="Meta description untuk search engine"
                    rows={2}
                  />
                </div>
              </div>
            </div>
          </ScrollArea>

          <DialogFooter className="border-t bg-muted/30 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Batal
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleSave("draft")}
              disabled={saving || !form.title.trim()}
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Simpan Draft
            </Button>
            <Button onClick={() => handleSave("published")} disabled={saving || !form.title.trim()}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Publish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus berita ini?"
        description="Berita akan dihapus permanen dan tidak dapat dikembalikan."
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
