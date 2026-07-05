import { update, remove } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

const COLL = "program_unggulan";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async () => {
    const { id } = await params;
    const body = await req.json();
    const item = await update(COLL, id, {
      title: body.title,
      description: body.description,
      icon: body.icon,
      order: body.order,
    });
    return ok(item);
  }) as any;
}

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
