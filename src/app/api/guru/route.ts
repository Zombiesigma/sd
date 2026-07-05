import { listAll, create } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { logActivity } from "@/lib/auth";

const COLL = "guru";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const jabatan = searchParams.get("jabatan");
  let items = await listAll<any>(COLL);
  if (q) {
    const ql = q.toLowerCase();
    items = items.filter(
      (g) =>
        g.name?.toLowerCase().includes(ql) ||
        g.mapel?.toLowerCase().includes(ql)
    );
  }
  if (jabatan) {
    items = items.filter((g) =>
      g.jabatan?.toLowerCase().includes(jabatan.toLowerCase())
    );
  }
  items.sort((a, b) => {
    const j = (a.jabatan || "").localeCompare(b.jabatan || "");
    if (j !== 0) return j;
    return (a.name || "").localeCompare(b.name || "");
  });
  return ok(items);
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.name) return err("Nama wajib diisi", 400);
    const item = await create(COLL, {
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
    });
    await logActivity(session.name, "create_guru", body.name);
    return ok(item);
  }) as any;
}
