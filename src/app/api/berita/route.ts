import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { requireAdmin, logActivity } from "@/lib/auth";
import { slugify } from "@/lib/api";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  const tag = searchParams.get("tag");
  const status = searchParams.get("status");
  const limit = parseInt(searchParams.get("limit") || "0");
  const sort = searchParams.get("sort") || "latest"; // latest | popular

  if (slug) {
    const post = await db.berita.findUnique({
      where: { slug },
      include: { category: true },
    });
    if (!post) return err("Berita tidak ditemukan", 404);
    await db.berita.update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    });
    return ok({ ...post, views: post.views + 1 });
  }

  const where: any = {};
  if (q) where.title = { contains: q };
  if (category) {
    const cat = await db.kategoriBerita.findUnique({ where: { slug: category } });
    if (cat) where.categoryId = cat.id;
  }
  if (tag) where.tags = { contains: tag };
  const session = await requireAdmin().catch(() => null);
  if (!session) where.status = "published";

  let orderBy: any = { createdAt: "desc" };
  if (sort === "popular") orderBy = { views: "desc" };

  let posts = await db.berita.findMany({
    where,
    include: { category: true },
    orderBy,
  });
  if (status) posts = posts.filter((p) => p.status === status);
  if (limit) posts = posts.slice(0, limit);
  return ok(posts);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul wajib diisi", 400);
    let slug = body.slug ? slugify(body.slug) : slugify(body.title);
    const existing = await db.berita.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;
    const post = await db.berita.create({
      data: {
        title: body.title,
        slug,
        excerpt: body.excerpt || null,
        content: body.content || "",
        thumbnail: body.thumbnail || null,
        images: body.images ? JSON.stringify(body.images) : null,
        categoryId: body.categoryId || null,
        tags: body.tags || null,
        status: body.status || "draft",
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
        seoTitle: body.seoTitle || null,
        seoDesc: body.seoDesc || null,
        author: session.name,
      },
      include: { category: true },
    });
    await logActivity(session.name, "create_berita", body.title);
    return ok(post);
  }) as any;
}
