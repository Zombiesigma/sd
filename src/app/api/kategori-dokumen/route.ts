import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";

export async function GET() {
  const items = await db.kategoriDokumen.findMany({
    include: { _count: { select: { dokumen: true } } },
    orderBy: { name: "asc" },
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.name) return err("Nama kategori wajib diisi", 400);
    const item = await db.kategoriDokumen.create({ data: { name: body.name } });
    return ok(item);
  }) as any;
}
