import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.guru.findUnique({ where: { id } });
  if (!item) return err("Guru tidak ditemukan", 404);
  return ok(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const item = await db.guru.update({
      where: { id },
      data: {
        name: body.name,
        photo: body.photo,
        jabatan: body.jabatan,
        mapel: body.mapel,
        nip: body.nip,
        pendidikan: body.pendidikan,
        pengalaman: body.pengalaman,
        prestasi: body.prestasi,
        email: body.email,
        phone: body.phone,
      },
    });
    await logActivity(session.name, "update_guru", item.name);
    return ok(item);
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const item = await db.guru.findUnique({ where: { id } });
    if (!item) return err("Guru tidak ditemukan", 404);
    await db.guru.delete({ where: { id } });
    await logActivity(session.name, "delete_guru", item.name);
    return ok({ success: true });
  }) as any;
}
