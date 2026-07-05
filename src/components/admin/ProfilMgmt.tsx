"use client";
import { useState, useEffect } from "react";
import { useFetch, AdminHeader, ImageUploader, ConfirmDelete, TableSkeleton, AdminEmpty } from "@/components/admin/shared";
import { api, parseJSON } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import {
  Save, Plus, Pencil, Trash2, Loader2, Sparkles, X, Building2,
} from "lucide-react";
import { toast } from "sonner";

interface Profil {
  id?: string;
  name?: string;
  npsn?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  sejarah?: string | null;
  visi?: string | null;
  misi?: string | null;
  identitas?: string | null;
  akreditasi?: string | null;
  strukturImg?: string | null;
  sambutan?: string | null;
  sambutanFoto?: string | null;
  kepalaNama?: string | null;
  kepalaNip?: string | null;
  fasilitas?: string | null;
  logo?: string | null;
  mapsEmbed?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  youtube?: string | null;
  tiktok?: string | null;
}
interface Statistik {
  siswa: number; guru: number; kelas: number; prestasi: number; alumni: number;
}
interface FasilitasItem { nama: string; icon: string; desc: string; }
interface Program {
  id: string; title: string; description?: string | null; icon?: string | null; order: number;
}

const iconOptions = [
  "BookOpen", "GraduationCap", "Trophy", "Music", "Palette", "Calculator",
  "FlaskConical", "Globe", "Computer", "Library", "HeartPulse", "Users",
  "Leaf", "Star", "Award", "PencilRuler",
];

export default function ProfilMgmt() {
  const { data: profil, loading, reload } = useFetch<Profil>("/api/profil");
  const { data: statistik } = useFetch<Statistik>("/api/statistik");
  const { data: programs, reload: reloadPrograms } = useFetch<Program[]>("/api/program");

  const [tab, setTab] = useState("utama");
  const [profilForm, setProfilForm] = useState<Profil>({});
  const [statForm, setStatForm] = useState<Statistik>({ siswa: 0, guru: 0, kelas: 0, prestasi: 0, alumni: 0 });
  const [fasilitas, setFasilitas] = useState<FasilitasItem[]>([]);
  const [savingProfil, setSavingProfil] = useState(false);
  const [savingStat, setSavingStat] = useState(false);

  // program dialog
  const [progDialog, setProgDialog] = useState(false);
  const [progEditing, setProgEditing] = useState<Program | null>(null);
  const [progForm, setProgForm] = useState({ title: "", description: "", icon: "BookOpen", order: 0 });
  const [progSaving, setProgSaving] = useState(false);
  const [progDel, setProgDel] = useState<string | null>(null);

  useEffect(() => {
    if (profil) {
      setProfilForm(profil);
      setFasilitas(parseJSON<FasilitasItem[]>(profil.fasilitas, []));
    }
  }, [profil]);

  useEffect(() => {
    if (statistik) setStatForm(statistik);
  }, [statistik]);

  const saveProfil = async () => {
    setSavingProfil(true);
    try {
      await api("/api/profil", {
        method: "PUT",
        body: JSON.stringify({ ...profilForm, fasilitas: JSON.stringify(fasilitas) }),
      });
      toast.success("Profil tersimpan");
      reload();
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan");
    } finally {
      setSavingProfil(false);
    }
  };

  const saveStatistik = async () => {
    setSavingStat(true);
    try {
      await api("/api/statistik", {
        method: "PUT",
        body: JSON.stringify(statForm),
      });
      toast.success("Statistik tersimpan");
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan");
    } finally {
      setSavingStat(false);
    }
  };

  // Program handlers
  const openCreateProg = () => {
    setProgEditing(null);
    setProgForm({ title: "", description: "", icon: "BookOpen", order: (programs || []).length });
    setProgDialog(true);
  };
  const openEditProg = (p: Program) => {
    setProgEditing(p);
    setProgForm({ title: p.title, description: p.description || "", icon: p.icon || "BookOpen", order: p.order });
    setProgDialog(true);
  };
  const submitProg = async () => {
    if (!progForm.title.trim()) { toast.error("Judul wajib diisi"); return; }
    setProgSaving(true);
    try {
      const body = {
        title: progForm.title.trim(),
        description: progForm.description || null,
        icon: progForm.icon,
        order: Number(progForm.order) || 0,
      };
      if (progEditing) {
        await api(`/api/program/${progEditing.id}`, { method: "PUT", body: JSON.stringify(body) });
        toast.success("Program diperbarui");
      } else {
        await api("/api/program", { method: "POST", body: JSON.stringify(body) });
        toast.success("Program ditambahkan");
      }
      setProgDialog(false);
      reloadPrograms();
    } catch (e: any) {
      toast.error(e.message || "Gagal menyimpan");
    } finally {
      setProgSaving(false);
    }
  };
  const deleteProg = async () => {
    if (!progDel) return;
    try {
      await api(`/api/program/${progDel}`, { method: "DELETE" });
      toast.success("Program dihapus");
      reloadPrograms();
      setProgDel(null);
    } catch (e: any) {
      toast.error(e.message || "Gagal menghapus");
    }
  };

  // Fasilitas helpers
  const addFasilitas = () => setFasilitas([...fasilitas, { nama: "", icon: "BookOpen", desc: "" }]);
  const updFasilitas = (i: number, field: keyof FasilitasItem, v: string) =>
    setFasilitas(fasilitas.map((f, idx) => (idx === i ? { ...f, [field]: v } : f)));
  const delFasilitas = (i: number) => setFasilitas(fasilitas.filter((_, idx) => idx !== i));

  if (loading) return <div className="space-y-2"><TableSkeleton rows={4} /></div>;

  return (
    <div>
      <AdminHeader
        title="Manajemen Profil Sekolah"
        description="Atur informasi sekolah, sejarah, visi misi, statistik, dan program unggulan."
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="flex w-full flex-wrap h-auto">
          <TabsTrigger value="utama">Profil Utama</TabsTrigger>
          <TabsTrigger value="sejarah">Sejarah & Sambutan</TabsTrigger>
          <TabsTrigger value="visi">Visi, Misi & Fasilitas</TabsTrigger>
          <TabsTrigger value="statistik">Statistik</TabsTrigger>
          <TabsTrigger value="program">Program Unggulan</TabsTrigger>
        </TabsList>

        {/* TAB 1: Profil Utama */}
        <TabsContent value="utama">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informasi Dasar Sekolah</CardTitle>
              <CardDescription>Data identitas utama sekolah.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Nama Sekolah</Label>
                  <Input value={profilForm.name || ""} onChange={(e) => setProfilForm({ ...profilForm, name: e.target.value })} />
                </div>
                <div>
                  <Label>NPSN</Label>
                  <Input value={profilForm.npsn || ""} onChange={(e) => setProfilForm({ ...profilForm, npsn: e.target.value })} />
                </div>
                <div>
                  <Label>Telepon</Label>
                  <Input value={profilForm.phone || ""} onChange={(e) => setProfilForm({ ...profilForm, phone: e.target.value })} />
                </div>
                <div>
                  <Label>Email</Label>
                  <Input value={profilForm.email || ""} onChange={(e) => setProfilForm({ ...profilForm, email: e.target.value })} />
                </div>
                <div>
                  <Label>Website</Label>
                  <Input value={profilForm.website || ""} onChange={(e) => setProfilForm({ ...profilForm, website: e.target.value })} />
                </div>
                <div>
                  <Label>Akreditasi</Label>
                  <Input value={profilForm.akreditasi || ""} onChange={(e) => setProfilForm({ ...profilForm, akreditasi: e.target.value })} placeholder="A (Unggul)" />
                </div>
              </div>
              <div>
                <Label>Alamat</Label>
                <Textarea value={profilForm.address || ""} onChange={(e) => setProfilForm({ ...profilForm, address: e.target.value })} rows={2} />
              </div>
              <div>
                <Label>Identitas Sekolah</Label>
                <Textarea value={profilForm.identitas || ""} onChange={(e) => setProfilForm({ ...profilForm, identitas: e.target.value })} rows={3} placeholder="Deskripsi identitas sekolah..." />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ImageUploader value={profilForm.logo || null} onChange={(v) => setProfilForm({ ...profilForm, logo: v })} label="Logo Sekolah" />
                <ImageUploader value={profilForm.strukturImg || null} onChange={(v) => setProfilForm({ ...profilForm, strukturImg: v })} label="Struktur Organisasi" />
              </div>
              <div>
                <Label>Google Maps Embed (HTML iframe)</Label>
                <Textarea value={profilForm.mapsEmbed || ""} onChange={(e) => setProfilForm({ ...profilForm, mapsEmbed: e.target.value })} rows={3} placeholder="<iframe src=...></iframe>" />
              </div>

              <div className="rounded-md border p-4">
                <h4 className="mb-3 text-sm font-semibold">Media Sosial</h4>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label>Facebook</Label>
                    <Input value={profilForm.facebook || ""} onChange={(e) => setProfilForm({ ...profilForm, facebook: e.target.value })} placeholder="URL" />
                  </div>
                  <div>
                    <Label>Instagram</Label>
                    <Input value={profilForm.instagram || ""} onChange={(e) => setProfilForm({ ...profilForm, instagram: e.target.value })} placeholder="URL" />
                  </div>
                  <div>
                    <Label>YouTube</Label>
                    <Input value={profilForm.youtube || ""} onChange={(e) => setProfilForm({ ...profilForm, youtube: e.target.value })} placeholder="URL" />
                  </div>
                  <div>
                    <Label>TikTok</Label>
                    <Input value={profilForm.tiktok || ""} onChange={(e) => setProfilForm({ ...profilForm, tiktok: e.target.value })} placeholder="URL" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={saveProfil} disabled={savingProfil} className="bg-primary text-primary-foreground">
                  {savingProfil ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Simpan Profil
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: Sejarah & Sambutan */}
        <TabsContent value="sejarah">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sejarah & Sambutan Kepala Sekolah</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div>
                <Label>Sejarah Sekolah</Label>
                <Textarea value={profilForm.sejarah || ""} onChange={(e) => setProfilForm({ ...profilForm, sejarah: e.target.value })} rows={6} />
              </div>
              <div>
                <Label>Sambutan Kepala Sekolah</Label>
                <Textarea value={profilForm.sambutan || ""} onChange={(e) => setProfilForm({ ...profilForm, sambutan: e.target.value })} rows={6} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Nama Kepala Sekolah</Label>
                  <Input value={profilForm.kepalaNama || ""} onChange={(e) => setProfilForm({ ...profilForm, kepalaNama: e.target.value })} />
                </div>
                <div>
                  <Label>NIP Kepala Sekolah</Label>
                  <Input value={profilForm.kepalaNip || ""} onChange={(e) => setProfilForm({ ...profilForm, kepalaNip: e.target.value })} />
                </div>
              </div>
              <ImageUploader value={profilForm.sambutanFoto || null} onChange={(v) => setProfilForm({ ...profilForm, sambutanFoto: v })} label="Foto Kepala Sekolah" />
              <div className="flex justify-end">
                <Button onClick={saveProfil} disabled={savingProfil} className="bg-primary text-primary-foreground">
                  {savingProfil ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Simpan
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: Visi, Misi, Fasilitas */}
        <TabsContent value="visi">
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-base">Visi & Misi</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div>
                <Label>Visi</Label>
                <Textarea value={profilForm.visi || ""} onChange={(e) => setProfilForm({ ...profilForm, visi: e.target.value })} rows={3} />
              </div>
              <div>
                <Label>Misi</Label>
                <Textarea value={profilForm.misi || ""} onChange={(e) => setProfilForm({ ...profilForm, misi: e.target.value })} rows={5} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Fasilitas Sekolah</CardTitle>
                  <CardDescription>Daftar fasilitas unggulan sekolah.</CardDescription>
                </div>
                <Button size="sm" variant="outline" onClick={addFasilitas}><Plus className="mr-1 h-4 w-4" />Tambah</Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {fasilitas.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Belum ada fasilitas. Klik Tambah.</p>
              ) : (
                fasilitas.map((f, i) => (
                  <div key={i} className="grid gap-2 rounded-md border p-3 sm:grid-cols-[1fr_180px_2fr_auto]">
                    <Input placeholder="Nama fasilitas" value={f.nama} onChange={(e) => updFasilitas(i, "nama", e.target.value)} />
                    <Select value={f.icon} onValueChange={(v) => updFasilitas(i, "icon", v)}>
                      <SelectTrigger className="w-full"><SelectValue placeholder="Ikon" /></SelectTrigger>
                      <SelectContent>
                        {iconOptions.map((ic) => <SelectItem key={ic} value={ic}>{ic}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Input placeholder="Deskripsi singkat" value={f.desc} onChange={(e) => updFasilitas(i, "desc", e.target.value)} />
                    <Button size="icon" variant="ghost" className="text-destructive" onClick={() => delFasilitas(i)}><X className="h-4 w-4" /></Button>
                  </div>
                ))
              )}
              <div className="flex justify-end">
                <Button onClick={saveProfil} disabled={savingProfil} className="bg-primary text-primary-foreground">
                  {savingProfil ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Simpan Visi, Misi & Fasilitas
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: Statistik */}
        <TabsContent value="statistik">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Statistik Sekolah</CardTitle>
              <CardDescription>Angka pencapaian yang ditampilkan di beranda.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { k: "siswa", l: "Jumlah Siswa" },
                { k: "guru", l: "Jumlah Guru" },
                { k: "kelas", l: "Jumlah Kelas" },
                { k: "prestasi", l: "Prestasi Diraih" },
                { k: "alumni", l: "Alumni" },
              ].map((s) => (
                <div key={s.k}>
                  <Label>{s.l}</Label>
                  <Input type="number" value={statForm[s.k as keyof Statistik]} onChange={(e) => setStatForm({ ...statForm, [s.k]: Number(e.target.value) })} />
                </div>
              ))}
              <div className="col-span-full flex justify-end">
                <Button onClick={saveStatistik} disabled={savingStat} className="bg-primary text-primary-foreground">
                  {savingStat ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                  Simpan Statistik
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 5: Program Unggulan */}
        <TabsContent value="program">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">Program Unggulan</CardTitle>
                  <CardDescription>Program-program unggulan sekolah.</CardDescription>
                </div>
                <Button size="sm" onClick={openCreateProg} className="bg-primary text-primary-foreground"><Plus className="mr-1 h-4 w-4" />Tambah Program</Button>
              </div>
            </CardHeader>
            <CardContent>
              {(programs || []).length === 0 ? (
                <AdminEmpty icon={Sparkles} title="Belum ada program" description="Tambahkan program unggulan pertama." />
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Urutan</TableHead>
                        <TableHead>Judul</TableHead>
                        <TableHead>Ikon</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(programs || []).map((p) => (
                        <TableRow key={p.id}>
                          <TableCell>{p.order}</TableCell>
                          <TableCell className="font-medium">{p.title}</TableCell>
                          <TableCell><Badge variant="outline">{p.icon || "-"}</Badge></TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" onClick={() => openEditProg(p)}><Pencil className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setProgDel(p.id)}><Trash2 className="h-4 w-4" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Program Dialog */}
      <Dialog open={progDialog} onOpenChange={(o) => { setProgDialog(o); if (!o) setProgEditing(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{progEditing ? "Edit Program" : "Tambah Program"}</DialogTitle>
            <DialogDescription>Lengkapi data program unggulan.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label>Judul *</Label>
              <Input value={progForm.title} onChange={(e) => setProgForm({ ...progForm, title: e.target.value })} placeholder="Kelas Inklusi" />
            </div>
            <div>
              <Label>Deskripsi</Label>
              <Textarea value={progForm.description} onChange={(e) => setProgForm({ ...progForm, description: e.target.value })} rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Ikon</Label>
                <Select value={progForm.icon} onValueChange={(v) => setProgForm({ ...progForm, icon: v })}>
                  <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {iconOptions.map((ic) => <SelectItem key={ic} value={ic}>{ic}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Urutan</Label>
                <Input type="number" value={progForm.order} onChange={(e) => setProgForm({ ...progForm, order: Number(e.target.value) })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProgDialog(false)}>Batal</Button>
            <Button onClick={submitProg} disabled={progSaving} className="bg-primary text-primary-foreground">
              {progSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              Simpan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDelete
        open={!!progDel}
        onOpenChange={(o) => !o && setProgDel(null)}
        onConfirm={deleteProg}
        title="Hapus program unggulan?"
      />
    </div>
  );
}
