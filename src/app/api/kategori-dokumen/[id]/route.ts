import { remove } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

const COLL = "kategori_dokumen";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async () => {
    const { id } = await params;
    await remove(COLL, id);
    return ok({ success: true });
  }) as any;
}
