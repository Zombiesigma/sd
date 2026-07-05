import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.prestasi.findUnique({ where: { id } });
  if (!item) return err("Prestasi tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.prestasi.update({
      where: { id },
      data: {
        title: body.title,
        type: body.type,
        level: body.level,
        year: body.year,
        description: body.description,
        dokumentasi: body.dokumentasi
          ? JSON.stringify(body.dokumentasi)
          : null,
      },
    });
    await logActivity(session.name, "update_prestasi", item.title);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await db.prestasi.findUnique({ where: { id } });
    if (!item) return err("Prestasi tidak ditemukan", 404);
    await db.prestasi.delete({ where: { id } });
    await logActivity(session.name, "delete_prestasi", item.title);
    return ok({ success: true });
  }) as any;
}
