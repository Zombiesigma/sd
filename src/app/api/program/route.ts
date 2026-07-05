import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";

export async function GET() {
  const items = await db.programUnggulan.findMany({ orderBy: { order: "asc" } });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.title) return err("Judul program wajib diisi", 400);
    const item = await db.programUnggulan.create({
      data: {
        title: body.title,
        description: body.description || null,
        icon: body.icon || null,
        order: body.order ?? 0,
      },
    });
    return ok(item);
  }) as any;
}
