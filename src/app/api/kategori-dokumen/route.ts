import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";

const COLL = "kategori_dokumen";
const DOKUMEN = "dokumen";

export async function GET() {
  const [items, dokumen] = await Promise.all([
    listAll<any>(COLL),
    listAll<any>(DOKUMEN),
  ]);
  items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  const result = items.map((c) => ({
    ...c,
    _count: { dokumen: dokumen.filter((d) => d.categoryId === c.id).length },
  }));
  return ok(result);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.name) return err("Nama kategori wajib diisi", 400);
    const item = await create(COLL, { name: body.name });
    return ok(item);
  }) as any;
}
