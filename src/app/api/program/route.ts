import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";

const COLL = "program_unggulan";

export async function GET() {
  let items = await listAll<any>(COLL);
  items.sort((a, b) => (a.order || 0) - (b.order || 0));
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    if (!body.title) return err("Judul program wajib diisi", 400);
    const item = await create(COLL, {
      title: body.title,
      description: body.description || null,
      icon: body.icon || null,
      order: body.order ?? 0,
    });
    return ok(item);
  }) as any;
}
