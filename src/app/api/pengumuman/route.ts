import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { requireAdmin, logActivity } from "@/lib/auth";

const COLL = "pengumuman";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const priority = searchParams.get("priority");
  const limit = parseInt(searchParams.get("limit") || "0");
  const session = await requireAdmin().catch(() => null);
  let items = await listAll<any>(COLL);
  if (q) {
    const ql = q.toLowerCase();
    items = items.filter((p) => p.title?.toLowerCase().includes(ql));
  }
  if (priority) items = items.filter((p) => p.priority === priority);
  if (!session) items = items.filter((p) => p.status === "published");
  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  if (limit) items = items.slice(0, limit);
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul wajib diisi", 400);
    const item = await create(COLL, {
      title: body.title,
      content: body.content || "",
      attachment: body.attachment || null,
      fileName: body.fileName || null,
      priority: body.priority || "normal",
      status: body.status || "published",
    });
    await logActivity(session.name, "create_pengumuman", body.title);
    return ok(item);
  }) as any;
}
