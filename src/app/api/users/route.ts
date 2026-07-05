import { db } from "@/lib/db";
import { ok, err, withAdmin } from "@/lib/http";
import { hashPassword } from "@/lib/auth";
import { logActivity } from "@/lib/auth";

export async function GET() {
  return withAdmin(async () => {
    const users = await db.adminUser.findMany({
      select: { id: true, email: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    });
    return ok(users);
  }) as any;
}

export async function POST(req: Request) {
  return withAdmin(async (session) => {
    const body = await req.json();
    if (!body.email || !body.password || !body.name)
      return err("Nama, email, dan password wajib diisi", 400);
    const existing = await db.adminUser.findUnique({ where: { email: body.email } });
    if (existing) return err("Email sudah terdaftar", 400);
    const user = await db.adminUser.create({
      data: {
        email: body.email,
        name: body.name,
        password: hashPassword(body.password),
        role: body.role || "operator",
      },
      select: { id: true, email: true, name: true, role: true },
    });
    await logActivity(session.name, "create_user", body.email);
    return ok(user);
  }) as any;
}
