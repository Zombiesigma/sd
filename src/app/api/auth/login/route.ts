import { db } from "@/lib/db";
import { hashPassword, verifyPassword, createSession } from "@/lib/auth";
import { ok, err } from "@/lib/http";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return err("Email dan password wajib diisi", 400);

    let user = await db.adminUser.findUnique({ where: { email } });

    // Auto-bootstrap super admin on first login attempt with default credentials
    if (!user && email === "admin@sd-harapanbangsa.sch.id") {
      user = await db.adminUser.create({
        data: {
          email,
          password: hashPassword("admin123"),
          name: "Administrator",
          role: "super_admin",
        },
      });
    }

    if (!user) return err("Email atau password salah", 401);
    if (!verifyPassword(password, user.password))
      return err("Email atau password salah", 401);

    await createSession(user.id, user.role, user.name);
    return ok({
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e: any) {
    return err(e?.message || "Login gagal", 500);
  }
}
