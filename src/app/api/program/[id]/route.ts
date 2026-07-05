import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async () => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.programUnggulan.update({
      where: { id },
      data: {
        title: body.title,
        description: body.description,
        icon: body.icon,
        order: body.order,
      },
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
    await db.programUnggulan.delete({ where: { id } });
    return ok({ success: true });
  }) as any;
}
