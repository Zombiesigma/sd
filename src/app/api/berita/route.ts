import {
  listAll,
  getByField,
  getById,
  create,
  attachCategory,
  incrementField,
} from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { requireAdmin, logActivity } from "@/lib/auth";
import { slugify } from "@/lib/api";

const COLL = "berita";
const CAT_COLL = "kategori_berita";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  const tag = searchParams.get("tag");
  const status = searchParams.get("status");
  const limit = parseInt(searchParams.get("limit") || "0");
  const sort = searchParams.get("sort") || "latest";

  if (slug) {
    const post = await getByField(COLL, "slug", slug);
    if (!post) return err("Berita tidak ditemukan", 404);
    const views = await incrementField(COLL, post.id, "views", 1);
    const withCat = await attachCategory({ ...post, views }, CAT_COLL);
    return ok(withCat);
  }

  const session = await requireAdmin().catch(() => null);
  let posts = await listAll<any>(COLL);

  if (q) {
    const ql = q.toLowerCase();
    posts = posts.filter((p) => p.title?.toLowerCase().includes(ql));
  }
  if (category) {
    const cat = await getByField(CAT_COLL, "slug", category);
    if (cat) posts = posts.filter((p) => p.categoryId === cat.id);
    else posts = [];
  }
  if (tag) {
    const tl = tag.toLowerCase();
    posts = posts.filter((p) =>
      p.tags?.toLowerCase().split(",").map((s: string) => s.trim()).includes(tl)
    );
  }
  if (!session) posts = posts.filter((p) => p.status === "published");
  if (status) posts = posts.filter((p) => p.status === status);

  if (sort === "popular") {
    posts.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    posts.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  if (limit) posts = posts.slice(0, limit);

  // Attach categories in parallel
  const withCats = await Promise.all(
    posts.map((p) => attachCategory(p, CAT_COLL))
  );
  return ok(withCats);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul wajib diisi", 400);
    let slug = body.slug ? slugify(body.slug) : slugify(body.title);
    const existing = await getByField(COLL, "slug", slug);
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;
    const post = await create(
      COLL,
      {
        title: body.title,
        slug,
        excerpt: body.excerpt || null,
        content: body.content || "",
        thumbnail: body.thumbnail || null,
        images: body.images ? JSON.stringify(body.images) : null,
        categoryId: body.categoryId || null,
        tags: body.tags || null,
        status: body.status || "draft",
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt).toISOString() : null,
        views: 0,
        seoTitle: body.seoTitle || null,
        seoDesc: body.seoDesc || null,
        author: session.name,
      }
    );
    await logActivity(session.name, "create_berita", body.title);
    const withCat = await attachCategory(post, CAT_COLL);
    return ok(withCat);
  }) as any;
}
