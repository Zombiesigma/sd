import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "prestasi";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const year = searchParams.get("year");
  let items = await listAll<any>(COLL);
  if (type) items = items.filter((p) => p.type === type);
  if (year) items = items.filter((p) => p.year === year);
  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul prestasi wajib diisi", 400);
    const item = await create(COLL, {
      title: body.title,
      type: body.type || "siswa",
      level: body.level || null,
      year: body.year || new Date().getFullYear().toString(),
      description: body.description || null,
      dokumentasi: body.dokumentasi ? JSON.stringify(body.dokumentasi) : null,
    });
    await logActivity(session.name, "create_prestasi", body.title);
    return ok(item);
  }) as any;
}
