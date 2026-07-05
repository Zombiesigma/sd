"use client";

import { useEffect, useState } from "react";
import { Container, PageBanner, EmptyState, GridSkeleton } from "@/components/site/shared";
import { api, parseJSON } from "@/lib/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Image as ImageIcon, Play, Images, Film, Eye } from "lucide-react";

type Galeri = {
  id: string;
  title: string;
  type: string;
  description?: string;
  cover?: string;
  items: string;
};

const FALLBACK_COVERS = [
  "/images/gallery-1.png",
  "/images/gallery-2.png",
  "/images/gallery-3.png",
];

function fallbackCover(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return FALLBACK_COVERS[Math.abs(h) % FALLBACK_COVERS.length];
}

function isYoutube(url: string) {
  return (
    url.includes("youtube.com/embed/") ||
    url.includes("youtube.com/watch") ||
    url.includes("youtu.be/")
  );
}

function youtubeEmbed(url: string) {
  if (url.includes("/embed/")) return url;
  const m =
    url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/);
  if (m) return `https://www.youtube.com/embed/${m[1]}`;
  return url;
}

export default function Galeri() {
  const [items, setItems] = useState<Galeri[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Galeri | null>(null);
  const [activeItem, setActiveItem] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<Galeri[]>("/api/galeri?type=foto").catch(() => []),
      api<Galeri[]>("/api/galeri?type=video").catch(() => []),
    ]).then(([f, v]) => {
      setItems([...(Array.isArray(f) ? f : []), ...(Array.isArray(v) ? v : [])]);
      setLoading(false);
    });
  }, []);

  const fotos = items.filter((i) => i.type === "foto");
  const videos = items.filter((i) => i.type === "video");

  const renderGrid = (list: Galeri[], isVideo: boolean) => {
    if (loading) return <GridSkeleton count={6} />;
    if (list.length === 0)
      return (
        <EmptyState
          icon={isVideo ? Film : Images}
          title={isVideo ? "Belum ada video" : "Belum ada album foto"}
        />
      );
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((g, i) => {
          const urls = parseJSON<string[]>(g.items, []);
          const cover = g.cover || fallbackCover(g.id);
          return (
            <button
              key={g.id}
              onClick={() => setActive(g)}
              className="group text-left rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all"
              style={{ animationDelay: `${i * 0.03}s` }}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                <img
                  src={cover}
                  alt={g.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = fallbackCover(g.id);
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                {isVideo ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-primary shadow-lg group-hover:scale-110 transition">
                      <Play className="h-6 w-6 ml-0.5 fill-primary" />
                    </div>
                  </div>
                ) : (
                  <Badge className="absolute top-3 right-3 bg-black/60 text-white border-transparent">
                    <ImageIcon className="h-3 w-3" />
                    {urls.length} foto
                  </Badge>
                )}
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <h3 className="font-bold text-white line-clamp-1">
                    {g.title}
                  </h3>
                  {g.description && (
                    <p className="mt-0.5 text-xs text-white/80 line-clamp-1">
                      {g.description}
                    </p>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const activeItems = active ? parseJSON<string[]>(active.items, []) : [];
  const isVideoActive = active?.type === "video";

  return (
    <>
      <PageBanner
        title="Galeri Sekolah"
        description="Dokumentasi kegiatan, fasilitas, dan momen berharga di SD Negeri Harapan Bangsa."
        breadcrumb="Beranda / Galeri"
        image="/images/gallery-1.png"
      />
      <Container className="py-12 sm:py-16">
        <Tabs defaultValue="foto" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="foto">
              <Images className="h-4 w-4" />
              Foto ({fotos.length})
            </TabsTrigger>
            <TabsTrigger value="video">
              <Film className="h-4 w-4" />
              Video ({videos.length})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="foto">{renderGrid(fotos, false)}</TabsContent>
          <TabsContent value="video">{renderGrid(videos, true)}</TabsContent>
        </Tabs>
      </Container>

      {/* Album modal */}
      <Dialog open={!!active} onOpenChange={(o) => !o && setActive(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>{active?.title}</DialogTitle>
            {active?.description && (
              <DialogDescription>{active.description}</DialogDescription>
            )}
          </DialogHeader>
          <div className="overflow-y-auto -mx-6 px-6 pb-2 max-h-[70vh]">
            {isVideoActive ? (
              <div className="space-y-4">
                {activeItems.map((src, i) => (
                  <div
                    key={i}
                    className="aspect-video overflow-hidden rounded-lg bg-black"
                  >
                    {isYoutube(src) ? (
                      <iframe
                        src={youtubeEmbed(src)}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={`Video ${i + 1}`}
                      />
                    ) : (
                      <video
                        src={src}
                        controls
                        className="h-full w-full"
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {activeItems.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveItem(src)}
                    className="relative aspect-square overflow-hidden rounded-lg bg-muted hover:opacity-80 transition group"
                  >
                    <img
                      src={src}
                      alt={`Foto ${i + 1}`}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          fallbackCover(active?.id || "x");
                      }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/40">
                      <Eye className="h-6 w-6 text-white" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Single image lightbox */}
      {activeItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveItem(null)}
        >
          <button
            className="absolute top-4 right-4 text-white text-3xl"
            onClick={() => setActiveItem(null)}
            aria-label="Tutup"
          >
            ×
          </button>
          <img
            src={activeItem}
            alt="Pratinjau"
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
