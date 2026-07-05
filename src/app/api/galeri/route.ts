import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "galeri";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  let items = await listAll<any>(COLL);
  if (type) items = items.filter((g) => g.type === type);
  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul album wajib diisi", 400);
    if (!body.items || !body.items.length)
      return err("Album harus memiliki minimal 1 item", 400);
    const item = await create(COLL, {
      title: body.title,
      type: body.type || "foto",
      description: body.description || null,
      cover: body.cover || body.items[0] || null,
      items: JSON.stringify(body.items),
    });
    await logActivity(session.name, "create_galeri", body.title);
    return ok(item);
  }) as any;
}
