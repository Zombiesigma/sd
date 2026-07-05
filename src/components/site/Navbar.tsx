"use client";

import { useState, useEffect } from "react";
import { useSite } from "@/store/site";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import { Container } from "@/components/site/shared";
import { cn } from "@/lib/utils";
import {
  Menu,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Youtube,
  LogIn,
  GraduationCap,
  ChevronRight,
} from "lucide-react";

const NAV_LINKS: { label: string; view: any }[] = [
  { label: "Beranda", view: "beranda" },
  { label: "Profil", view: "profil" },
  { label: "Guru", view: "guru" },
  { label: "Berita", view: "berita" },
  { label: "Pengumuman", view: "pengumuman" },
  { label: "Prestasi", view: "prestasi" },
  { label: "Galeri", view: "galeri" },
  { label: "Unduhan", view: "unduhan" },
  { label: "Kontak", view: "kontak" },
];

export default function Navbar() {
  const view = useSite((s) => s.view);
  const navigate = useSite((s) => s.navigate);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (v: string) => {
    if (v === "berita") return view === "berita" || view === "berita-detail";
    if (v === "guru") return view === "guru" || view === "guru-detail";
    if (v === "pengumuman")
      return view === "pengumuman" || view === "pengumuman-detail";
    return view === v;
  };

  const handleNav = (v: string) => {
    navigate(v as any);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Top info bar */}
      <div className="hidden md:block bg-primary text-primary-foreground">
        <Container className="flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              (022) 6612-3456
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              info@sd-harapanbangsa.sch.id
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-primary-foreground/80">Ikuti kami:</span>
            <a
              href="https://facebook.com/sdnharapanbangsa"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary-foreground/80 transition"
              aria-label="Facebook"
            >
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://instagram.com/sdnharapanbangsa"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary-foreground/80 transition"
              aria-label="Instagram"
            >
              <Instagram className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://youtube.com/@sdnharapanbangsa"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary-foreground/80 transition"
              aria-label="YouTube"
            >
              <Youtube className="h-3.5 w-3.5" />
            </a>
          </div>
        </Container>
      </div>

      {/* Main nav */}
      <div
        className={cn(
          "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b transition-shadow",
          scrolled ? "shadow-sm border-border" : "border-transparent"
        )}
      >
        <Container className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => handleNav("beranda")}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-primary/10 p-1 ring-2 ring-primary/20 overflow-hidden flex items-center justify-center">
              <img
                src="/images/logo-sekolah.png"
                alt="Logo SD Negeri Harapan Bangsa"
                className="h-full w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <GraduationCap className="absolute h-6 w-6 text-primary opacity-0" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition">
                SD Negeri Harapan Bangsa
              </div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">
                Akreditasi A (Unggul) • Bandung
              </div>
            </div>
          </button>

          {/* Desktop nav links */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((link) => (
              <button
                key={link.view}
                onClick={() => handleNav(link.view)}
                className={cn(
                  "relative px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive(link.view)
                    ? "text-primary"
                    : "text-foreground/70 hover:text-foreground hover:bg-accent"
                )}
              >
                {link.label}
                {isActive(link.view) && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded-full bg-primary" />
                )}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => handleNav("ppdb")}
              className="hidden sm:inline-flex bg-amber-500 text-white hover:bg-amber-600 shadow-sm"
            >
              PPDB 2025
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button
              onClick={() => handleNav("admin-login")}
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
            >
              <LogIn className="h-4 w-4" />
              Admin
            </Button>

            {/* Mobile menu trigger */}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Buka menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[360px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <img
                      src="/images/logo-sekolah.png"
                      alt=""
                      className="h-8 w-8 object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display =
                          "none";
                      }}
                    />
                    SD Negeri Harapan Bangsa
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-2 flex flex-col gap-1 px-4">
                  {NAV_LINKS.map((link) => (
                    <SheetClose asChild key={link.view}>
                      <button
                        onClick={() => handleNav(link.view)}
                        className={cn(
                          "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors text-left",
                          isActive(link.view)
                            ? "bg-primary/10 text-primary"
                            : "text-foreground/80 hover:bg-accent"
                        )}
                      >
                        {link.label}
                        <ChevronRight className="h-4 w-4 opacity-50" />
                      </button>
                    </SheetClose>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-2 border-t p-4">
                  <SheetClose asChild>
                    <Button
                      onClick={() => handleNav("ppdb")}
                      className="bg-amber-500 text-white hover:bg-amber-600 w-full"
                    >
                      PPDB 2025/2026
                    </Button>
                  </SheetClose>
                  <SheetClose asChild>
                    <Button
                      onClick={() => handleNav("admin-login")}
                      variant="outline"
                      className="w-full"
                    >
                      <LogIn className="h-4 w-4" />
                      Login Admin
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </Container>
      </div>
    </header>
  );
}
