import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity, getSession } from "@/lib/auth";

const COLL = "banner";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get("all") === "true";
  const session = await getSession();
  let items = await listAll<any>(COLL);
  if (!all || !session) items = items.filter((b) => b.active !== false);
  items.sort((a, b) => (a.order || 0) - (b.order || 0));
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title || !body.image)
      return err("Judul dan gambar wajib diisi", 400);
    const item = await create(COLL, {
      title: body.title,
      subtitle: body.subtitle || null,
      image: body.image,
      link: body.link || null,
      order: body.order ?? 0,
      active: body.active ?? true,
    });
    await logActivity(session.name, "create_banner", body.title);
    return ok(item);
  }) as any;
}
