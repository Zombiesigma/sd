import { getById, update, remove } from "@/lib/firestore";
import { ok, err, withAdmin } from "@/lib/http";
import { hashPassword, verifyPassword, logActivity } from "@/lib/auth";

const COLL = "admin_users";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    const body = await req.json();
    const existing = await getById(COLL, id);
    if (!existing) return err("User tidak ditemukan", 404);

    // Password change
    if (body.newPassword) {
      if (body.currentPassword) {
        if (!verifyPassword(body.currentPassword, existing.password))
          return err("Password saat ini salah", 400);
      } else if (session.role !== "super_admin") {
        return err("Password saat ini wajib diisi", 400);
      }
      await update(COLL, id, { password: hashPassword(body.newPassword) });
      await logActivity(session.name, "change_password", existing.email);
      return ok({ success: true });
    }

    const user = await update(COLL, id, {
      name: body.name ?? existing.name,
      email: body.email ?? existing.email,
      role: body.role ?? existing.role,
    });
    await logActivity(session.name, "update_user", user.email);
    return ok({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  }) as any;
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAdmin(async (session) => {
    const { id } = await params;
    if (id === session.userId)
      return err("Tidak dapat menghapus akun sendiri", 400);
    const user = await getById(COLL, id);
    if (!user) return err("User tidak ditemukan", 404);
    await remove(COLL, id);
    await logActivity(session.name, "delete_user", user.email);
    return ok({ success: true });
  }) as any;
}
