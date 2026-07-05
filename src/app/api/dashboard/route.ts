import { count, listAll } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

export async function GET() {
  return withAdmin(async () => {
    const [
      beritaCount,
      pengumumanCount,
      guruCount,
      galeriCount,
      dokumenCount,
      bannerCount,
      prestasiCount,
      usersCount,
      allBerita,
      logs,
    ] = await Promise.all([
      count("berita"),
      count("pengumuman"),
      count("guru"),
      count("galeri"),
      count("dokumen"),
      count("banner"),
      count("prestasi"),
      count("admin_users"),
      listAll<any>("berita"),
      listAll<any>("activity_logs"),
    ]);

    const publishedBerita = allBerita.filter((b) => b.status === "published").length;
    const draftBerita = allBerita.filter((b) => b.status === "draft").length;

    const recentBerita = [...allBerita]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5)
      .map((b) => ({
        id: b.id,
        title: b.title,
        status: b.status,
        views: b.views || 0,
        createdAt: b.createdAt,
      }));

    const topBerita = [...allBerita]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 5)
      .map((b) => ({ id: b.id, title: b.title, views: b.views || 0 }));

    const recentLogs = [...logs]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 10);

    return ok({
      counts: {
        berita: beritaCount,
        pengumuman: pengumumanCount,
        guru: guruCount,
        galeri: galeriCount,
        dokumen: dokumenCount,
        banner: bannerCount,
        prestasi: prestasiCount,
        users: usersCount,
      },
      publishedBerita,
      draftBerita,
      recentBerita,
      topBerita,
      logs: recentLogs,
    });
  }) as any;
}
