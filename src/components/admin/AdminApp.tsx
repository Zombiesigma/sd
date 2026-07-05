"use client";
import { useEffect, useState, useMemo } from "react";
import {
  LayoutDashboard,
  Newspaper,
  Megaphone,
  Users,
  Trophy,
  Images,
  FileDown,
  GalleryHorizontalEnd,
  School,
  UserCog,
  FolderOpen,
  History,
  LogOut,
  ExternalLink,
  Menu,
  GraduationCap,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useSite, type AdminSection } from "@/store/site";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

import Login from "./Login";
import Dashboard from "./Dashboard";
import BeritaMgmt from "./BeritaMgmt";
import PengumumanMgmt from "./PengumumanMgmt";
import GuruMgmt from "./GuruMgmt";
import PrestasiMgmt from "./PrestasiMgmt";
import GaleriMgmt from "./GaleriMgmt";
import DokumenMgmt from "./DokumenMgmt";
import BannerMgmt from "./BannerMgmt";
import ProfilMgmt from "./ProfilMgmt";
import UsersMgmt from "./UsersMgmt";
import MediaMgmt from "./MediaMgmt";
import LogsMgmt from "./LogsMgmt";

type NavItem = {
  icon: typeof LayoutDashboard;
  label: string;
  section: AdminSection;
  group?: string;
};

const NAV_ITEMS: NavItem[] = [
  { icon: LayoutDashboard, label: "Dashboard", section: "dashboard", group: "Utama" },
  { icon: Newspaper, label: "Berita", section: "berita", group: "Konten" },
  { icon: Megaphone, label: "Pengumuman", section: "pengumuman", group: "Konten" },
  { icon: Users, label: "Guru & Tenaga Kependidikan", section: "guru", group: "Konten" },
  { icon: Trophy, label: "Prestasi", section: "prestasi", group: "Konten" },
  { icon: Images, label: "Galeri", section: "galeri", group: "Konten" },
  { icon: FileDown, label: "Pusat Unduhan", section: "dokumen", group: "Konten" },
  { icon: GalleryHorizontalEnd, label: "Banner", section: "banner", group: "Tampilan" },
  { icon: School, label: "Profil Sekolah", section: "profil", group: "Tampilan" },
  { icon: FolderOpen, label: "Media Manager", section: "media", group: "Sistem" },
  { icon: UserCog, label: "Pengguna", section: "users", group: "Sistem" },
  { icon: History, label: "Log Aktivitas", section: "logs", group: "Sistem" },
];

const SECTION_TITLES: Record<AdminSection, string> = {
  dashboard: "Dashboard",
  berita: "Manajemen Berita",
  pengumuman: "Manajemen Pengumuman",
  guru: "Guru & Tenaga Kependidikan",
  prestasi: "Manajemen Prestasi",
  galeri: "Manajemen Galeri",
  dokumen: "Pusat Unduhan",
  banner: "Manajemen Banner",
  profil: "Profil Sekolah",
  users: "Manajemen Pengguna",
  media: "Media Manager",
  logs: "Log Aktivitas",
};

export default function AdminApp() {
  const isAdmin = useSite((s) => s.isAdmin);
  const adminUser = useSite((s) => s.adminUser);
  const navigate = useSite((s) => s.navigate);
  const setAdmin = useSite((s) => s.setAdmin);
  const section = useSite((s) => s.adminSection);
  const setAdminSection = useSite((s) => s.setAdminSection);

  const [checking, setChecking] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Verify session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api<{ session: { name: string; role: string } | null }>(
          "/api/auth/me"
        );
        if (!active) return;
        if (!res.session) {
          setAdmin(false, null);
        } else if (!adminUser) {
          setAdmin(true, { name: res.session.name, role: res.session.role });
        }
      } catch {
        if (active) setAdmin(false, null);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
      setAdmin(false, null);
      toast.success("Anda telah keluar");
      navigate("beranda");
    } catch (e: any) {
      toast.error(e.message || "Gagal logout");
    } finally {
      setLoggingOut(false);
    }
  };

  const groupedNav = useMemo(() => {
    const groups: Record<string, NavItem[]> = {};
    for (const item of NAV_ITEMS) {
      const g = item.group || "Lainnya";
      if (!groups[g]) groups[g] = [];
      groups[g].push(item);
    }
    return groups;
  }, []);

  const currentTitle = SECTION_TITLES[section] || "Dashboard";

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return <Login />;
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 p-1">
          <img
            src="/images/logo-sekolah.png"
            alt="Logo"
            className="h-full w-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold leading-tight">SD Harapan Bangsa</p>
          <p className="text-[11px] text-muted-foreground">Admin Panel</p>
        </div>
      </div>

      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-5">
          {Object.entries(groupedNav).map(([group, items]) => (
            <div key={group}>
              <p className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                {group}
              </p>
              <div className="space-y-0.5">
                {items.map((item) => {
                  const active = section === item.section;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.section}
                      onClick={() => {
                        setAdminSection(item.section);
                        onNavigate?.();
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate text-left">{item.label}</span>
                      {active && <ChevronRight className="ml-auto h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <div className="border-t p-3">
        <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {adminUser?.name?.charAt(0).toUpperCase() || "A"}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{adminUser?.name}</p>
            <p className="truncate text-[11px] capitalize text-muted-foreground">
              {adminUser?.role?.replace("_", " ")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSection = () => {
    switch (section) {
      case "dashboard":
        return <Dashboard />;
      case "berita":
        return <BeritaMgmt />;
      case "pengumuman":
        return <PengumumanMgmt />;
      case "guru":
        return <GuruMgmt />;
      case "prestasi":
        return <PrestasiMgmt />;
      case "galeri":
        return <GaleriMgmt />;
      case "dokumen":
        return <DokumenMgmt />;
      case "banner":
        return <BannerMgmt />;
      case "profil":
        return <ProfilMgmt />;
      case "users":
        return <UsersMgmt />;
      case "media":
        return <MediaMgmt />;
      case "logs":
        return <LogsMgmt />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-muted/30">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-background lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Navigasi Admin</SheetTitle>
          </SheetHeader>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Buka menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
            </Sheet>
            <div className="flex min-w-0 items-center gap-2">
              <GraduationCap className="hidden h-5 w-5 text-primary sm:block" />
              <h1 className="truncate text-lg font-bold tracking-tight">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("beranda")}
              className="hidden sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" /> Lihat Situs
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("beranda")}
              className="sm:hidden"
              aria-label="Lihat situs"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>

            <div className="hidden items-center gap-2 rounded-lg border px-3 py-1.5 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {adminUser?.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <div className="leading-tight">
                <p className="max-w-[120px] truncate text-xs font-medium">
                  {adminUser?.name}
                </p>
                <p className="max-w-[120px] truncate text-[10px] capitalize text-muted-foreground">
                  {adminUser?.role?.replace("_", " ")}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={loggingOut}
              className="text-destructive hover:bg-destructive/5 hover:text-destructive"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </div>
        </header>

        {/* Section content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{renderSection()}</div>
        </main>
      </div>
    </div>
  );
}
