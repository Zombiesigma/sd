import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { requireAdmin, logActivity } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const priority = searchParams.get("priority");
  const limit = parseInt(searchParams.get("limit") || "0");
  const where: any = {};
  if (q) where.title = { contains: q };
  if (priority) where.priority = priority;
  const session = await requireAdmin().catch(() => null);
  if (!session) where.status = "published";
  let items = await db.pengumuman.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  if (limit) items = items.slice(0, limit);
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul wajib diisi", 400);
    const item = await db.pengumuman.create({
      data: {
        title: body.title,
        content: body.content || "",
        attachment: body.attachment || null,
        fileName: body.fileName || null,
        priority: body.priority || "normal",
        status: body.status || "published",
      },
    });
    await logActivity(session.name, "create_pengumuman", body.title);
    return ok(item);
  }) as any;
}
