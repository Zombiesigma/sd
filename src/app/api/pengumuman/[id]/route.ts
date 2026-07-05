import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.pengumuman.findUnique({ where: { id } });
  if (!item) return err("Pengumuman tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.pengumuman.update({
      where: { id },
      data: {
        title: body.title,
        content: body.content,
        attachment: body.attachment,
        fileName: body.fileName,
        priority: body.priority,
        status: body.status,
      },
    });
    await logActivity(session.name, "update_pengumuman", item.title);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await db.pengumuman.findUnique({ where: { id } });
    if (!item) return err("Pengumuman tidak ditemukan", 404);
    await db.pengumuman.delete({ where: { id } });
    await logActivity(session.name, "delete_pengumuman", item.title);
    return ok({ success: true });
  }) as any;
}
