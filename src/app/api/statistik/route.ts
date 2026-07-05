import { getById, upsert } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

const COLL = "statistik";

export async function GET() {
  let s = await getById(COLL, "singleton");
  if (!s) {
    s = await upsert(COLL, "singleton", {
      siswa: 0,
      guru: 0,
      kelas: 0,
      prestasi: 0,
      alumni: 0,
    });
  }
  return ok(s);
}

export async function PUT(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    const s = await upsert(COLL, "singleton", {
      siswa: body.siswa ?? 0,
      guru: body.guru ?? 0,
      kelas: body.kelas ?? 0,
      prestasi: body.prestasi ?? 0,
      alumni: body.alumni ?? 0,
    });
    return ok(s);
  }) as any;
}
