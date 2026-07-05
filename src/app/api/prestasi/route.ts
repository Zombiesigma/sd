import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const year = searchParams.get("year");
  const where: any = {};
  if (type) where.type = type;
  if (year) where.year = year;
  const items = await db.prestasi.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.title) return err("Judul prestasi wajib diisi", 400);
    const item = await db.prestasi.create({
      data: {
        title: body.title,
        type: body.type || "siswa",
        level: body.level || null,
        year: body.year || new Date().getFullYear().toString(),
        description: body.description || null,
        dokumentasi: body.dokumentasi
          ? JSON.stringify(body.dokumentasi)
          : null,
      },
    });
    await logActivity(session.name, "create_prestasi", body.title);
    return ok(item);
  }) as any;
}
