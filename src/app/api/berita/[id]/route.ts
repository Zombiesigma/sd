import {
  getById,
  getByField,
  update,
  remove,
  attachCategory,
} from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";
import { slugify } from "@/lib/api";

const COLL = "berita";
const CAT_COLL = "kategori_berita";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await getById(COLL, id);
  if (!post) return err("Berita tidak ditemukan", 404);
  const withCat = await attachCategory(post, CAT_COLL);
  return ok(withCat);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const existing = await getById(COLL, id);
    if (!existing) return err("Berita tidak ditemukan", 404);
    let slug = existing.slug;
    if (body.title && body.title !== existing.title) {
      slug = slugify(body.title);
      const dup = await getByField(COLL, "slug", slug);
      if (dup && dup.id !== id) slug = `${slug}-${Date.now().toString(36)}`;
    }
    const post = await update(COLL, id, {
      title: body.title ?? existing.title,
      slug,
      excerpt: body.excerpt ?? existing.excerpt,
      content: body.content ?? existing.content,
      thumbnail: body.thumbnail ?? existing.thumbnail,
      images: body.images ? JSON.stringify(body.images) : existing.images,
      categoryId: body.categoryId ?? existing.categoryId,
      tags: body.tags ?? existing.tags,
      status: body.status ?? existing.status,
      scheduledAt: body.scheduledAt
        ? new Date(body.scheduledAt).toISOString()
        : existing.scheduledAt,
      seoTitle: body.seoTitle ?? existing.seoTitle,
      seoDesc: body.seoDesc ?? existing.seoDesc,
    });
    await logActivity(session.name, "update_berita", post.title);
    const withCat = await attachCategory(post, CAT_COLL);
    return ok(withCat);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const post = await getById(COLL, id);
    if (!post) return err("Berita tidak ditemukan", 404);
    await remove(COLL, id);
    await logActivity(session.name, "delete_berita", post.title);
    return ok({ success: true });
  }) as any;
}
