import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const where: any = {};
  if (type) where.type = type;
  const items = await db.galeri.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul album wajib diisi", 400);
    if (!body.items || !body.items.length)
      return err("Album harus memiliki minimal 1 item", 400);
    const item = await db.galeri.create({
      data: {
        title: body.title,
        type: body.type || "foto",
        description: body.description || null,
        cover: body.cover || body.items[0] || null,
        items: JSON.stringify(body.items),
      },
    });
    await logActivity(session.name, "create_galeri", body.title);
    return ok(item);
  }) as any;
}
