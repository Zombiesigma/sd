import {
  listAll,
  create,
  attachCategory,
} from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "dokumen";
const CAT_COLL = "kategori_dokumen";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const category = searchParams.get("category");
  let items = await listAll<any>(COLL);
  if (q) {
    const ql = q.toLowerCase();
    items = items.filter((d) => d.title?.toLowerCase().includes(ql));
  }
  if (category) items = items.filter((d) => d.categoryId === category);
  items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const withCats = await Promise.all(
    items.map((d) => attachCategory(d, CAT_COLL))
  );
  return ok(withCats);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul dokumen wajib diisi", 400);
    if (!body.fileUrl) return err("File dokumen wajib diunggah", 400);
    const item = await create(COLL, {
      title: body.title,
      deskripsi: body.deskripsi || null,
      categoryId: body.categoryId || null,
      fileUrl: body.fileUrl,
      fileName: body.fileName || null,
      fileSize: body.fileSize || null,
      fileType: body.fileType || null,
      downloads: 0,
    });
    await logActivity(session.name, "create_dokumen", body.title);
    const withCat = await attachCategory(item, CAT_COLL);
    return ok(withCat);
  }) as any;
}
