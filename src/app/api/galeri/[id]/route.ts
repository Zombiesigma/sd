import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.galeri.findUnique({ where: { id } });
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
    const item = await db.galeri.update({
      where: { id },
      data: {
        title: body.title,
        type: body.type,
        description: body.description,
        cover: body.cover,
        items: body.items ? JSON.stringify(body.items) : undefined,
      },
    });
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
    const item = await db.galeri.findUnique({ where: { id } });
    if (!item) return err("Album tidak ditemukan", 404);
    await db.galeri.delete({ where: { id } });
    await logActivity(session.name, "delete_galeri", item.title);
    return ok({ success: true });
  }) as any;
}
