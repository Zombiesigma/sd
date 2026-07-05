import {
  getById,
  update,
  remove,
  attachCategory,
} from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "dokumen";
const CAT_COLL = "kategori_dokumen";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await getById(COLL, id);
  if (!item) return err("Dokumen tidak ditemukan", 404);
  const withCat = await attachCategory(item, CAT_COLL);
  return ok(withCat);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await update(COLL, id, {
      title: body.title,
      deskripsi: body.deskripsi,
      categoryId: body.categoryId,
      fileUrl: body.fileUrl,
      fileName: body.fileName,
      fileSize: body.fileSize,
      fileType: body.fileType,
    });
    await logActivity(session.name, "update_dokumen", item.title);
    const withCat = await attachCategory(item, CAT_COLL);
    return ok(withCat);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await getById(COLL, id);
    if (!item) return err("Dokumen tidak ditemukan", 404);
    await remove(COLL, id);
    await logActivity(session.name, "delete_dokumen", item.title);
    return ok({ success: true });
  }) as any;
}
