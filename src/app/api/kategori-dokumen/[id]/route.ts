import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async () => {
    const { id } = await params;
    await db.kategoriDokumen.delete({ where: { id } });
    return ok({ success: true });
  }) as any;
}
