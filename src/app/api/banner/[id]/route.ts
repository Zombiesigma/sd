import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.banner.findUnique({ where: { id } });
  if (!item) return err("Banner tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.banner.update({
      where: { id },
      data: {
        title: body.title,
        subtitle: body.subtitle,
        image: body.image,
        link: body.link,
        order: body.order,
        active: body.active,
      },
    });
    await logActivity(session.name, "update_banner", item.title);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await db.banner.findUnique({ where: { id } });
    if (!item) return err("Banner tidak ditemukan", 404);
    await db.banner.delete({ where: { id } });
    await logActivity(session.name, "delete_banner", item.title);
    return ok({ success: true });
  }) as any;
}
