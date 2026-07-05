"use client";

import { useEffect, useState } from "react";
import { useSite } from "@/store/site";
import { Container } from "@/components/site/shared";
import { api } from "@/lib/api";
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  GraduationCap,
  ArrowUpRight,
  Heart,
} from "lucide-react";

type Profile = {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
  logo?: string;
};

const QUICK_LINKS: { label: string; view: any }[] = [
  { label: "Beranda", view: "beranda" },
  { label: "Profil Sekolah", view: "profil" },
  { label: "Guru & Staf", view: "guru" },
  { label: "Berita", view: "berita" },
  { label: "Kontak", view: "kontak" },
];

const LAYANAN_LINKS: { label: string; view: any }[] = [
  { label: "PPDB 2025", view: "ppdb" },
  { label: "Prestasi", view: "prestasi" },
  { label: "Galeri", view: "galeri" },
  { label: "Pusat Unduhan", view: "unduhan" },
];

export default function Footer() {
  const navigate = useSite((s) => s.navigate);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    api<Profile>("/api/profil")
      .then(setProfile)
      .catch(() => setProfile(null));
  }, []);

  const schoolName = profile?.name || "SD Negeri Harapan Bangsa";
  const address =
    profile?.address ||
    "Jl. Pendidikan No. 45, Kelurahan Sukamaju, Kecamatan Cibadak, Kota Bandung, Jawa Barat 40231";
  const phone = profile?.phone || "(022) 6612-3456";
  const email = profile?.email || "info@sd-harapanbangsa.sch.id";

  return (
    <footer className="mt-auto bg-slate-900 text-slate-300">
      {/* Main */}
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand + description */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-11 w-11 rounded-full bg-white/5 p-1.5 ring-1 ring-white/10 flex items-center justify-center overflow-hidden">
                <img
                  src="/images/logo-sekolah.png"
                  alt="Logo"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display =
                      "none";
                  }}
                />
              </div>
              <div>
                <div className="font-bold text-white text-base">
                  {schoolName}
                </div>
                <div className="text-xs text-slate-400">Akreditasi A (Unggul)</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Sekolah dasar negeri di Bandung yang berkomitmen mencetak generasi
              cerdas, berakhlak mulia, mandiri, dan berwawasan teknologi.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {profile?.facebook && (
                <a
                  href={profile.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white/5 hover:bg-primary text-slate-300 hover:text-white transition"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {profile?.instagram && (
                <a
                  href={profile.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white/5 hover:bg-primary text-slate-300 hover:text-white transition"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {profile?.youtube && (
                <a
                  href={profile.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white/5 hover:bg-primary text-slate-300 hover:text-white transition"
                >
                  <Youtube className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Tautan Cepat
            </h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.view}>
                  <button
                    onClick={() => navigate(l.view)}
                    className="inline-flex items-center gap-1.5 text-slate-400 hover:text-primary transition"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Layanan */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Layanan
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LAYANAN_LINKS.map((l) => (
                <li key={l.view}>
                  <button
                    onClick={() => navigate(l.view)}
                    className="inline-flex items-center gap-1.5 text-slate-400 hover:text-primary transition"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                    {l.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">
              Hubungi Kami
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5 text-slate-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <a href={`tel:${phone}`} className="hover:text-white transition">
                  {phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-slate-400">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a
                  href={`mailto:${email}`}
                  className="hover:text-white transition break-all"
                >
                  {email}
                </a>
              </li>
            </ul>
            <button
              onClick={() => navigate("ppdb")}
              className="mt-5 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
            >
              <GraduationCap className="h-4 w-4" />
              Daftar PPDB 2025
            </button>
          </div>
        </div>
      </Container>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-2 py-4 text-xs text-slate-500 sm:flex-row">
          <p>© 2024 {schoolName}. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Powered by{" "}
            <span className="inline-flex items-center gap-1 font-medium text-slate-300">
              <Heart className="h-3 w-3 text-primary" />
              Tim Sekolah
            </span>
          </p>
        </Container>
      </div>
    </footer>
  );
}
