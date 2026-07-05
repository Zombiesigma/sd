import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  const where: any = {};
  if (q) where.title = { contains: q };
  if (category) where.categoryId = category;
  const items = await db.dokumen.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul dokumen wajib diisi", 400);
    if (!body.fileUrl) return err("File dokumen wajib diunggah", 400);
    const item = await db.dokumen.create({
      data: {
        title: body.title,
        deskripsi: body.deskripsi || null,
        categoryId: body.categoryId || null,
        fileUrl: body.fileUrl,
        fileName: body.fileName || null,
        fileSize: body.fileSize || null,
        fileType: body.fileType || null,
      },
      include: { category: true },
    });
    await logActivity(session.name, "create_dokumen", body.title);
    return ok(item);
  }) as any;
}
