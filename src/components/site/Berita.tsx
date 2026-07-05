"use client";

import { useEffect, useState, useMemo } from "react";
import { useSite } from "@/store/site";
import {
  Container,
  PageBanner,
  EmptyState,
} from "@/components/site/shared";
import { api, formatDate, timeAgo, parseJSON, excerpt } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  ArrowLeft,
  CalendarDays,
  Eye,
  User,
  Tag,
  Flame,
  Clock,
  Newspaper,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type Category = { id: string; name: string; slug: string };
type Berita = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  thumbnail?: string;
  images?: string;
  tags?: string;
  status: string;
  views: number;
  author?: string;
  createdAt: string;
  category?: Category | null;
};

const PER_PAGE = 6;
const FALLBACK_THUMBS = [
  "/images/news-1.png",
  "/images/news-2.png",
  "/images/news-3.png",
];

function fallbackThumb(slug: string) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) | 0;
  return FALLBACK_THUMBS[Math.abs(h) % FALLBACK_THUMBS.length];
}

/* ============================================================
   LIST
============================================================ */
function BeritaList() {
  const navigate = useSite((s) => s.navigate);
  const [items, setItems] = useState<Berita[]>([]);
  const [popular, setPopular] = useState<Berita[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string>("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    Promise.all([
      api<Berita[]>("/api/berita?status=published"),
      api<Berita[]>("/api/berita?sort=popular&limit=5&status=published"),
      api<Category[]>("/api/kategori-berita"),
    ])
      .then(([b, pop, cats]) => {
        setItems(Array.isArray(b) ? b : []);
        setPopular(Array.isArray(pop) ? pop : []);
        setCategories(Array.isArray(cats) ? cats : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let r = items;
    if (q) {
      const k = q.toLowerCase();
      r = r.filter((b) => b.title.toLowerCase().includes(k));
    }
    if (activeCat) r = r.filter((b) => b.category?.slug === activeCat);
    return r;
  }, [items, q, activeCat]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const paged = filtered.slice(
    (currentPage - 1) * PER_PAGE,
    currentPage * PER_PAGE
  );

  const resetPage = () => setPage(1);

  return (
    <>
      <PageBanner
        title="Berita & Kabar Terkini"
        description="Ikuti kabar terbaru seputar kegiatan, prestasi, dan informasi penting dari SD Negeri Harapan Bangsa."
        breadcrumb="Beranda / Berita"
        image="/images/news-1.png"
      />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Main column */}
          <div className="lg:col-span-2">
            {/* Search */}
            <div className="relative mb-5">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  resetPage();
                }}
                placeholder="Cari berita..."
                className="pl-9"
              />
            </div>

            {/* Category chips */}
            <div className="mb-6 flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setActiveCat("");
                  resetPage();
                }}
                className={
                  "rounded-full border px-3 py-1 text-xs font-medium transition " +
                  (activeCat === ""
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background hover:bg-accent")
                }
              >
                Semua
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setActiveCat(c.slug);
                    resetPage();
                  }}
                  className={
                    "rounded-full border px-3 py-1 text-xs font-medium transition " +
                    (activeCat === c.slug
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-accent")
                  }
                >
                  {c.name}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="space-y-5">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex gap-4 rounded-2xl border bg-card p-4"
                  >
                    <Skeleton className="h-24 w-32 shrink-0 rounded-lg" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : paged.length === 0 ? (
              <EmptyState
                icon={Newspaper}
                title="Tidak ada berita"
                description={q || activeCat ? "Coba filter lain." : undefined}
              />
            ) : (
              <>
                <div className="space-y-5">
                  {paged.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => navigate("berita-detail", b.slug)}
                      className="group flex w-full gap-4 rounded-2xl border bg-card p-3 sm:p-4 text-left shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="relative aspect-[4/3] w-28 sm:w-44 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <img
                          src={b.thumbnail || fallbackThumb(b.slug)}
                          alt={b.title}
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              fallbackThumb(b.slug);
                          }}
                        />
                        {b.category && (
                          <Badge className="absolute top-2 left-2 bg-primary/90 text-primary-foreground border-transparent text-[10px]">
                            {b.category.name}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col min-w-0">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-1.5">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            {formatDate(b.createdAt)}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {b.views}
                          </span>
                        </div>
                        <h3 className="font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                          {b.title}
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {b.excerpt || excerpt(b.content, 140)}
                        </p>
                        <span className="mt-auto pt-2 text-xs font-semibold text-primary">
                          Baca selengkapnya →
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setPage(currentPage - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Prev
                    </Button>
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setPage(i + 1)}
                        className={
                          "h-9 min-w-9 rounded-md border px-3 text-sm font-medium transition " +
                          (currentPage === i + 1
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background hover:bg-accent")
                        }
                      >
                        {i + 1}
                      </button>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setPage(currentPage + 1)}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <h3 className="flex items-center gap-2 font-bold mb-4">
                <Flame className="h-4 w-4 text-amber-500" />
                Berita Populer
              </h3>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-14 w-full" />
                  ))}
                </div>
              ) : popular.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada berita populer.
                </p>
              ) : (
                <div className="space-y-3">
                  {popular.map((b, i) => (
                    <button
                      key={b.id}
                      onClick={() => navigate("berita-detail", b.slug)}
                      className="group flex w-full gap-3 text-left"
                    >
                      <span className="text-2xl font-bold text-primary/30 group-hover:text-primary/60 transition leading-none w-6 shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition">
                          {b.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {timeAgo(b.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <h3 className="flex items-center gap-2 font-bold mb-4">
                <Clock className="h-4 w-4 text-primary" />
                Terbaru
              </h3>
              <div className="space-y-3">
                {(loading ? [] : items.slice(0, 4)).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => navigate("berita-detail", b.slug)}
                    className="group block w-full text-left"
                  >
                    <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition">
                      {b.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDate(b.createdAt)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}

/* ============================================================
   DETAIL
============================================================ */
function BeritaDetail() {
  const param = useSite((s) => s.param);
  const navigate = useSite((s) => s.navigate);
  const [post, setPost] = useState<Berita | null>(null);
  const [popular, setPopular] = useState<Berita[]>([]);
  const [related, setRelated] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImg, setActiveImg] = useState<string | null>(null);

  useEffect(() => {
    if (!param) return;
    let active = true;
    api<Berita>(`/api/berita?slug=${encodeURIComponent(param)}`)
      .then((d) => {
        if (active) setPost(d);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    api<Berita[]>("/api/berita?sort=popular&limit=5&status=published")
      .then((d) => setPopular(Array.isArray(d) ? d : []))
      .catch(() => {});
    api<Berita[]>("/api/berita?limit=10&status=published")
      .then((d) => setRelated(Array.isArray(d) ? d : []))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [param]);

  const images = post ? parseJSON<string[]>(post.images, []) : [];
  const tags = post?.tags
    ? post.tags.split(",").map((t) => t.trim()).filter(Boolean)
    : [];
  const contentParas = post ? post.content.split("\n").filter(Boolean) : [];
  const relatedFiltered = related
    .filter(
      (b) =>
        b.slug !== post?.slug && b.category?.slug === post?.category?.slug
    )
    .slice(0, 4);

  return (
    <>
      <PageBanner
        title="Detail Berita"
        breadcrumb="Beranda / Berita / Detail"
        image="/images/news-1.png"
      />
      <Container className="py-12 sm:py-16">
        <Button
          variant="ghost"
          onClick={() => navigate("berita")}
          className="mb-6 -ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke berita
        </Button>

        {loading ? (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-72 w-full rounded-xl" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
            </div>
          </div>
        ) : notFound || !post ? (
          <EmptyState
            icon={Newspaper}
            title="Berita tidak ditemukan"
            description="Berita yang Anda cari tidak tersedia atau telah dihapus."
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-3">
            {/* Main */}
            <article className="lg:col-span-2">
              {post.category && (
                <Badge className="mb-3 bg-primary/10 text-primary border-transparent">
                  {post.category.name}
                </Badge>
              )}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
                {post.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground border-y py-3">
                {post.author && (
                  <span className="flex items-center gap-1.5">
                    <User className="h-4 w-4 text-primary" />
                    {post.author}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  {formatDate(post.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-primary" />
                  {post.views} kali dilihat
                </span>
              </div>

              {post.thumbnail && (
                <div className="mt-6 overflow-hidden rounded-xl bg-muted">
                  <img
                    src={post.thumbnail}
                    alt={post.title}
                    className="w-full h-auto"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        fallbackThumb(post.slug);
                    }}
                  />
                </div>
              )}

              <div className="mt-6 space-y-4 text-foreground/90 leading-relaxed">
                {contentParas.map((p, i) => (
                  <p key={i} className="text-justify">
                    {p}
                  </p>
                ))}
              </div>

              {/* Image gallery */}
              {images.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-3 font-bold text-foreground">Galeri Foto</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {images.map((src, i) => (
                      <button
                        key={i}
                        onClick={() => setActiveImg(src)}
                        className="aspect-square overflow-hidden rounded-lg bg-muted hover:opacity-90 transition"
                      >
                        <img
                          src={src}
                          alt={`Foto ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {tags.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {tags.map((t) => (
                    <Badge
                      key={t}
                      variant="secondary"
                      className="bg-muted text-muted-foreground"
                    >
                      #{t}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Related */}
              {relatedFiltered.length > 0 && (
                <div className="mt-10 border-t pt-6">
                  <h3 className="mb-4 font-bold text-foreground">
                    Artikel Terkait
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {relatedFiltered.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => navigate("berita-detail", b.slug)}
                        className="group flex gap-3 rounded-xl border bg-card p-3 text-left hover:shadow-md transition"
                      >
                        <div className="aspect-square w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                          <img
                            src={b.thumbnail || fallbackThumb(b.slug)}
                            alt={b.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium line-clamp-2 group-hover:text-primary transition">
                            {b.title}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatDate(b.createdAt)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* Sidebar */}
            <aside className="space-y-6">
              <div className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="flex items-center gap-2 font-bold mb-4">
                  <Flame className="h-4 w-4 text-amber-500" />
                  Berita Populer
                </h3>
                <div className="space-y-3">
                  {popular.map((b, i) => (
                    <button
                      key={b.id}
                      onClick={() => navigate("berita-detail", b.slug)}
                      className="group flex w-full gap-3 text-left"
                    >
                      <span className="text-2xl font-bold text-primary/30 group-hover:text-primary/60 transition leading-none w-6 shrink-0">
                        {i + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition">
                          {b.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {timeAgo(b.createdAt)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}
      </Container>

      {/* Lightbox for image gallery */}
      {activeImg && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveImg(null)}
        >
          <button
            className="absolute top-4 right-4 text-white text-3xl"
            onClick={() => setActiveImg(null)}
            aria-label="Tutup"
          >
            ×
          </button>
          <img
            src={activeImg}
            alt="Pratinjau"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default function Berita() {
  const view = useSite((s) => s.view);
  const param = useSite((s) => s.param);
  if (view === "berita-detail")
    return <BeritaDetail key={param} />;
  return <BeritaList />;
}
