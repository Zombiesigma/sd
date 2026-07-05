import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { slugify } from "@/lib/api";

export async function GET() {
  const items = await db.kategoriBerita.findMany({
    include: { _count: { select: { berita: true } } },
    orderBy: { name: "asc" },
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.name) return err("Nama kategori wajib diisi", 400);
    const item = await db.kategoriBerita.create({
      data: { name: body.name, slug: slugify(body.name) },
    });
    return ok(item);
  }) as any;
}
