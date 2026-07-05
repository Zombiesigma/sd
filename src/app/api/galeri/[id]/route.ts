import { getById, update, remove } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "galeri";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await getById(COLL, id);
  if (!item) return err("Album tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const data: any = {
      title: body.title,
      type: body.type,
      description: body.description,
      cover: body.cover,
    };
    if (body.items) data.items = JSON.stringify(body.items);
    const item = await update(COLL, id, data);
    await logActivity(session.name, "update_galeri", item.title);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await getById(COLL, id);
    if (!item) return err("Album tidak ditemukan", 404);
    await remove(COLL, id);
    await logActivity(session.name, "delete_galeri", item.title);
    return ok({ success: true });
  }) as any;
}
