"use client";
import { create } from "zustand";

export type View =
  | "beranda"
  | "profil"
  | "guru"
  | "guru-detail"
  | "berita"
  | "berita-detail"
  | "pengumuman"
  | "pengumuman-detail"
  | "prestasi"
  | "galeri"
  | "unduhan"
  | "kontak"
  | "ppdb"
  | "admin-login"
  | "admin";

type AdminSection =
  | "dashboard"
  | "berita"
  | "pengumuman"
  | "guru"
  | "prestasi"
  | "galeri"
  | "dokumen"
  | "banner"
  | "profil"
  | "users"
  | "media"
  | "logs";

interface SiteState {
  view: View;
  param: string | null;
  adminSection: AdminSection;
  isAdmin: boolean;
  adminUser: { name: string; role: string } | null;
  navigate: (view: View, param?: string | null) => void;
  setAdmin: (val: boolean, user?: { name: string; role: string } | null) => void;
  setAdminSection: (s: AdminSection) => void;
}

export const useSite = create<SiteState>((set) => ({
  view: "beranda",
  param: null,
  adminSection: "dashboard",
  isAdmin: false,
  adminUser: null,
  navigate: (view, param = null) => {
    set({ view, param });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  },
  setAdmin: (val, user = null) => set({ isAdmin: val, adminUser: user }),
  setAdminSection: (s) => set({ adminSection: s }),
}));

export type { AdminSection };
