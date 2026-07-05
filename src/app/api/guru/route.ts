import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const jabatan = searchParams.get("jabatan");
  const where: any = {};
  if (q) where.name = { contains: q };
  if (jabatan) where.jabatan = { contains: jabatan };
  const items = await db.guru.findMany({
    where,
    orderBy: [{ jabatan: "asc" }, { name: "asc" }],
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.name) return err("Nama wajib diisi", 400);
    const item = await db.guru.create({
      data: {
        name: body.name,
        photo: body.photo || null,
        jabatan: body.jabatan || "Guru",
        mapel: body.mapel || null,
        nip: body.nip || null,
        pendidikan: body.pendidikan || null,
        pengalaman: body.pengalaman || null,
        prestasi: body.prestasi || null,
        email: body.email || null,
        phone: body.phone || null,
      },
    });
    await logActivity(session.name, "create_guru", body.name);
    return ok(item);
  }) as any;
}
