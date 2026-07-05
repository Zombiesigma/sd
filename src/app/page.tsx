"use client";
import { useEffect } from "react";
import { useSite, View } from "@/store/site";
import { api } from "@/lib/api";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import Beranda from "@/components/site/Beranda";
import Profil from "@/components/site/Profil";
import Guru from "@/components/site/Guru";
import Berita from "@/components/site/Berita";
import Pengumuman from "@/components/site/Pengumuman";
import Prestasi from "@/components/site/Prestasi";
import Galeri from "@/components/site/Galeri";
import Unduhan from "@/components/site/Unduhan";
import Kontak from "@/components/site/Kontak";
import Ppdb from "@/components/site/Ppdb";
import AdminApp from "@/components/admin/AdminApp";
import Login from "@/components/admin/Login";

const PUBLIC_SECTIONS: Record<string, React.ComponentType> = {
  beranda: Beranda,
  profil: Profil,
  guru: Guru,
  "guru-detail": Guru,
  berita: Berita,
  "berita-detail": Berita,
  pengumuman: Pengumuman,
  "pengumuman-detail": Pengumuman,
  prestasi: Prestasi,
  galeri: Galeri,
  unduhan: Unduhan,
  kontak: Kontak,
  ppdb: Ppdb,
};

export default function Home() {
  const view = useSite((s) => s.view);
  const setAdmin = useSite((s) => s.setAdmin);

  // Restore admin session on first load
  useEffect(() => {
    api<{ session: { userId: string; role: string; name: string } | null }>(
      "/api/auth/me"
    )
      .then((res) => {
        if (res.session) {
          setAdmin(true, { name: res.session.name, role: res.session.role });
        }
      })
      .catch(() => {});
  }, [setAdmin]);

  // Admin views: full-screen, no public navbar/footer
  if (view === "admin-login") return <Login />;
  if (view === "admin") return <AdminApp />;

  const Section = PUBLIC_SECTIONS[view] || Beranda;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Section />
      </main>
      <Footer />
    </div>
  );
}
