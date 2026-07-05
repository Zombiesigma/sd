import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function GET() {
  let s = await db.statistik.findUnique({ where: { id: "singleton" } });
  if (!s) {
    s = await db.statistik.create({ data: { id: "singleton" } });
  }
  return ok(s);
}

export async function PUT(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    const s = await db.statistik.upsert({
      where: { id: "singleton" },
      update: {
        siswa: body.siswa ?? 0,
        guru: body.guru ?? 0,
        kelas: body.kelas ?? 0,
        prestasi: body.prestasi ?? 0,
        alumni: body.alumni ?? 0,
      },
      create: { id: "singleton", ...body },
    });
    return ok(s);
  }) as any;
}
