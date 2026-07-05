import { db } from "@/lib/db";
import { ok, err } from "@/lib/http";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = await db.dokumen.findUnique({ where: { id } });
  if (!doc) return err("Dokumen tidak ditemukan", 404);
  await db.dokumen.update({
    where: { id },
    data: { downloads: { increment: 1 } },
  });
  return ok({ url: doc.fileUrl, downloads: doc.downloads + 1 });
}
