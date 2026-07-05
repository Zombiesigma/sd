import { listAll, create, getByField } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { hashPassword, logActivity } from "@/lib/auth";

const COLL = "admin_users";

export async function GET() {
  return withAdmin(async () => {
    const users = await listAll<any>(COLL);
    users.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const safe = users.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.name,
      role: u.role,
      createdAt: u.createdAt,
    }));
    return ok(safe);
  }) as any;
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.email || !body.password || !body.name)
      return err("Nama, email, dan password wajib diisi", 400);
    const existing = await getByField(COLL, "email", body.email);
    if (existing) return err("Email sudah terdaftar", 400);
    const user = await create(COLL, {
      email: body.email,
      name: body.name,
      password: hashPassword(body.password),
      role: body.role || "operator",
    });
    await logActivity(session.name, "create_user", body.email);
    return ok({ id: user.id, email: user.email, name: user.name, role: user.role });
  }) as any;
}
