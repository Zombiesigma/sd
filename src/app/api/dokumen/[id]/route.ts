import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.dokumen.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!item) return err("Dokumen tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.dokumen.update({
      where: { id },
      data: {
        title: body.title,
        deskripsi: body.deskripsi,
        categoryId: body.categoryId,
        fileUrl: body.fileUrl,
        fileName: body.fileName,
        fileSize: body.fileSize,
        fileType: body.fileType,
      },
      include: { category: true },
    });
    await logActivity(session.name, "update_dokumen", item.title);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await db.dokumen.findUnique({ where: { id } });
    if (!item) return err("Dokumen tidak ditemukan", 404);
    await db.dokumen.delete({ where: { id } });
    await logActivity(session.name, "delete_dokumen", item.title);
    return ok({ success: true });
  }) as any;
}
