"use client";
import { useState, useMemo } from "react";
import { useFetch, useResource, AdminHeader, ConfirmDelete, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { useSite } from "@/store/site";
import { api, formatDate } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, KeyRound, Users as UsersIcon, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const roleColor: Record<string, string> = {
  super_admin: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  admin: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  operator: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};
const roleLabel: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  operator: "Operator",
};

export default function UsersMgmt() {
  const adminUser = useSite((s) => s.adminUser);
  const { data, loading, reload } = useFetch<User[]>("/api/users");
  const { data: meData } = useFetch<{ session: { userId: string; role: string; name: string } | null }>("/api/auth/me");
  const { create, update, remove, saving } = useResource<User>("/api/users");

  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [pwTarget, setPwTarget] = useState<User | null>(null);
  const [delId, setDelId] = useState<string | null>(null);

  const [createForm, setCreateForm] = useState({ name: "", email: "", password: "", role: "operator" });
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "operator" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwSaving, setPwSaving] = useState(false);

  const currentUserId = meData?.session?.userId;
  const isSuperAdmin = meData?.session?.role === "super_admin" || adminUser?.role === "super_admin";

  const openCreate = () => {
    setCreateForm({ name: "", email: "", password: "", role: "operator" });
    setCreateOpen(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setEditForm({ name: u.name, email: u.email, role: u.role });
    setEditOpen(true);
  };

  const openPw = (u: User) => {
    setPwTarget(u);
    setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setPwOpen(true);
  };

  const submitCreate = async () => {
    if (!createForm.name.trim() || !createForm.email.trim() || !createForm.password) {
      toast.error("Nama, email, dan password wajib diisi");
      return;
    }
    try {
      await create({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
      });
      setCreateOpen(false);
      reload();
    } catch { /* handled */ }
  };

  const submitEdit = async () => {
    if (!editing) return;
    if (!editForm.name.trim() || !editForm.email.trim()) {
      toast.error("Nama dan email wajib diisi");
      return;
    }
    try {
      await update(editing.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
      });
      setEditOpen(false);
      reload();
    } catch { /* handled */ }
  };

  const submitPw = async () => {
    if (!pwTarget) return;
    if (!pwForm.newPassword) { toast.error("Password baru wajib diisi"); return; }
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error("Konfirmasi password tidak cocok"); return; }
    if (!isSuperAdmin && !pwForm.currentPassword) { toast.error("Password saat ini wajib diisi"); return; }
    setPwSaving(true);
    try {
      await api(`/api/users/${pwTarget.id}`, {
        method: "PUT",
        body: JSON.stringify({
          currentPassword: isSuperAdmin ? undefined : pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      toast.success("Password berhasil diubah");
      setPwOpen(false);
    } catch (e: any) {
      toast.error(e.message || "Gagal mengubah password");
    } finally {
      setPwSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!delId) return;
    const ok = await remove(delId);
    if (ok) { reload(); setDelId(null); }
  };

  return (
    <div>
      <AdminHeader
        title="Manajemen Pengguna"
        description={`Anda masuk sebagai: ${adminUser?.name || "—"} (${roleLabel[adminUser?.role || ""] || adminUser?.role || "—"})`}
        action={<Button onClick={openCreate} className="bg-primary text-primary-foreground"><Plus className="mr-2 h-4 w-4" />Tambah Pengguna</Button>}
      />

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (data || []).length === 0 ? (
        <AdminEmpty icon={UsersIcon} title="Belum ada pengguna" description="Tambahkan pengguna admin pertama." />
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Dibuat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">
                    {u.name}
                    {u.id === currentUserId && (
                      <Badge variant="outline" className="ml-2 text-[10px]">Anda</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={roleColor[u.role]}>{roleLabel[u.role] || u.role}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button size="sm" variant="ghost" onClick={() => openEdit(u)} title="Edit"><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" onClick={() => openPw(u)} title="Ganti Password"><KeyRound className="h-4 w-4" /></Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive"
                      disabled={u.id === currentUserId}
                      title={u.id === currentUserId ? "Tidak dapat menghapus akun sendiri" : "Hapus"}
                      onClick={() => setDelId(u.id)}
                    ><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create Dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Pengguna</DialogTitle>
            <DialogDescription>Buat akun admin baru.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Nama Lengkap *</Label>
              <Input value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} />
            </div>
            <div>
              <Label>Email *</Label>
              <Input type="email" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} />
            </div>
            <div>
              <Label>Password *</Label>
              <Input type="password" value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={createForm.role} onValueChange={(v) => setCreateForm({ ...createForm, role: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="operator">Operator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Batal</Button>
            <Button onClick={submitCreate} disabled={saving} className="bg-primary text-primary-foreground">
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => { setEditOpen(o); if (!o) setEditing(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Pengguna</DialogTitle>
            <DialogDescription>Ubah data pengguna.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Nama Lengkap *</Label>
              <Input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
            </div>
            <div>
              <Label>Email *</Label>
              <Input type="email" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
            </div>
            <div>
              <Label>Role</Label>
              <Select value={editForm.role} onValueChange={(v) => setEditForm({ ...editForm, role: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="operator">Operator</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>Batal</Button>
            <Button onClick={submitEdit} disabled={saving} className="bg-primary text-primary-foreground">
              {saving ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={pwOpen} onOpenChange={(o) => { setPwOpen(o); if (!o) setPwTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Ganti Password</DialogTitle>
            <DialogDescription>
              {pwTarget && `Untuk akun: ${pwTarget.name} (${pwTarget.email})`}
              {isSuperAdmin && pwTarget && pwTarget.id !== currentUserId && (
                <span className="mt-1 flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3 w-3" /> Sebagai Super Admin, Anda dapat mengubah tanpa password saat ini.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {!(isSuperAdmin && pwTarget && pwTarget.id !== currentUserId) && (
              <div>
                <Label>Password Saat Ini {!isSuperAdmin ? "*" : ""}</Label>
                <Input type="password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
              </div>
            )}
            <div>
              <Label>Password Baru *</Label>
              <Input type="password" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
            </div>
            <div>
              <Label>Konfirmasi Password Baru *</Label>
              <Input type="password" value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPwOpen(false)}>Batal</Button>
            <Button onClick={submitPw} disabled={pwSaving} className="bg-primary text-primary-foreground">
              {pwSaving ? "Menyimpan..." : "Ubah Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        onConfirm={confirmDelete}
        title="Hapus pengguna?"
        description="Akun akan dihapus permanen."
      />
    </div>
  );
}
