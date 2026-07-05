import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { slugify } from "@/lib/api";

const COLL = "kategori_berita";
const BERITA = "berita";

export async function GET() {
  const [items, berita] = await Promise.all([
    listAll<any>(COLL),
    listAll<any>(BERITA),
  ]);
  items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const result = items.map((c) => ({
    ...c,
    _count: { berita: berita.filter((b) => b.categoryId === c.id).length },
  }));
  return ok(result);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.name) return err("Nama kategori wajib diisi", 400);
    const item = await create(COLL, {
      name: body.name,
      slug: slugify(body.name),
    });
    return ok(item);
  }) as any;
}
