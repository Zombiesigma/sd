import { getById, incrementField } from "@/lib/firestore";
import { ok, err } from "@/lib/http";

const COLL = "dokumen";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const doc = await getById(COLL, id);
  if (!doc) return err("Dokumen tidak ditemukan", 404);
  const downloads = await incrementField(COLL, id, "downloads", 1);
  return ok({ url: doc.fileUrl, downloads });
}
