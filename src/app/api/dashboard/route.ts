import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function GET() {
  return withAdmin(async () => {
    const [berita, pengumuman, guru, galeri, dokumen, banner, prestasi, users, logs] =
      await Promise.all([
        db.berita.count(),
        db.pengumuman.count(),
        db.guru.count(),
        db.galeri.count(),
        db.dokumen.count(),
        db.banner.count(),
        db.prestasi.count(),
        db.adminUser.count(),
        db.activityLog.findMany({ take: 10, orderBy: { createdAt: "desc" } }),
      ]);
    const publishedBerita = await db.berita.count({
      where: { status: "published" },
    });
    const draftBerita = await db.berita.count({ where: { status: "draft" } });
    const recentBerita = await db.berita.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, status: true, views: true, createdAt: true },
    });
    const topBerita = await db.berita.findMany({
      take: 5,
      orderBy: { views: "desc" },
      select: { id: true, title: true, views: true },
    });
    return ok({
      counts: { berita, pengumuman, guru, galeri, dokumen, banner, prestasi, users },
      publishedBerita,
      draftBerita,
      recentBerita,
      topBerita,
      logs,
    });
  }) as any;
}
