import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async () => {
    const { id } = await params;
    await db.kategoriBerita.delete({ where: { id } });
    return ok({ success: true });
  }) as any;
}
