import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";
import { slugify } from "@/lib/api";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await db.berita.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!post) return err("Berita tidak ditemukan", 404);
  return ok(post);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const existing = await db.berita.findUnique({ where: { id } });
    if (!existing) return err("Berita tidak ditemukan", 404);
    let slug = existing.slug;
    if (body.title && body.title !== existing.title) {
      slug = slugify(body.title);
      const dup = await db.berita.findUnique({ where: { slug } });
      if (dup && dup.id !== id) slug = `${slug}-${Date.now().toString(36)}`;
    }
    const post = await db.berita.update({
      where: { id },
      data: {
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
          ? new Date(body.scheduledAt)
          : existing.scheduledAt,
        seoTitle: body.seoTitle ?? existing.seoTitle,
        seoDesc: body.seoDesc ?? existing.seoDesc,
      },
      include: { category: true },
    });
    await logActivity(session.name, "update_berita", post.title);
    return ok(post);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const post = await db.berita.findUnique({ where: { id } });
    if (!post) return err("Berita tidak ditemukan", 404);
    await db.berita.delete({ where: { id } });
    await logActivity(session.name, "delete_berita", post.title);
    return ok({ success: true });
  }) as any;
}
