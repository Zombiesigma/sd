"use client";

import { useEffect, useState } from "react";
import { useSite } from "@/store/site";
import { Container, PageBanner } from "@/components/site/shared";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Facebook,
  Instagram,
  Youtube,
  Send,
  MessageSquare,
} from "lucide-react";

type Profile = {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  mapsEmbed?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
};

const DEFAULT_MAPS =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.7!2d107.6!3d-6.9!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwNTQnMDAuMCJTIDEwN8KwMzYnMDAuMCJF!5e0!3m2!1sen!2sid!4v1700000000000";

export default function Kontak() {
  const navigate = useSite((s) => s.navigate);
  const [p, setP] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    nama: "",
    email: "",
    subjek: "",
    pesan: "",
  });

  useEffect(() => {
    api<Profile>("/api/profil")
      .then(setP)
      .catch(() => setP(null))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama || !form.email || !form.pesan) {
      toast.error("Mohon lengkapi nama, email, dan pesan.");
      return;
    }
    setSubmitting(true);
    // Simulate submission
    await new Promise((r) => setTimeout(r, 900));
    setSubmitting(false);
    setForm({ nama: "", email: "", subjek: "", pesan: "" });
    toast.success("Pesan terkirim! Kami akan menghubungi Anda segera.");
  };

  const address = p?.address || "Jl. Pendidikan No. 45, Kelurahan Sukamaju, Kecamatan Cibadak, Kota Bandung, Jawa Barat 40231";
  const phone = p?.phone || "(022) 6612-3456";
  const email = p?.email || "info@sd-harapanbangsa.sch.id";
  const website = p?.website || "www.sd-harapanbangsa.sch.id";
  const mapsEmbed = p?.mapsEmbed || DEFAULT_MAPS;

  return (
    <>
      <PageBanner
        title="Hubungi Kami"
        description="Kami senang mendengar dari Anda. Silakan hubungi kami untuk pertanyaan, saran, atau informasi lebih lanjut."
        breadcrumb="Beranda / Kontak"
        image="/images/campus.png"
      />
      <Container className="py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Contact info */}
          <div>
            <h2 className="text-2xl font-bold mb-2">Informasi Kontak</h2>
            <p className="text-muted-foreground mb-6">
              Jangan ragu untuk menghubungi kami melalui kontak berikut atau
              datang langsung ke sekolah.
            </p>

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Alamat
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                      {address}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Telepon
                    </h3>
                    <a
                      href={`tel:${phone}`}
                      className="text-sm text-muted-foreground hover:text-primary transition mt-0.5 block"
                    >
                      {phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Email
                    </h3>
                    <a
                      href={`mailto:${email}`}
                      className="text-sm text-muted-foreground hover:text-primary transition mt-0.5 block break-all"
                    >
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Website
                    </h3>
                    <span className="text-sm text-muted-foreground mt-0.5 block">
                      {website}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-4 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Jam Operasional
                    </h3>
                    <div className="mt-1 text-sm text-muted-foreground space-y-0.5">
                      <div className="flex justify-between gap-6">
                        <span>Senin - Jumat</span>
                        <span className="font-medium text-foreground">
                          07.00 - 15.00 WIB
                        </span>
                      </div>
                      <div className="flex justify-between gap-6">
                        <span>Sabtu</span>
                        <span className="font-medium text-foreground">
                          07.00 - 12.00 WIB
                        </span>
                      </div>
                      <div className="flex justify-between gap-6">
                        <span>Minggu</span>
                        <span className="font-medium text-foreground">
                          Libur
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social */}
                <div className="flex items-center gap-2 pt-2">
                  {p?.facebook && (
                    <a
                      href={p.facebook}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Facebook"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition"
                    >
                      <Facebook className="h-5 w-5" />
                    </a>
                  )}
                  {p?.instagram && (
                    <a
                      href={p.instagram}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="Instagram"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition"
                    >
                      <Instagram className="h-5 w-5" />
                    </a>
                  )}
                  {p?.youtube && (
                    <a
                      href={p.youtube}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="YouTube"
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition"
                    >
                      <Youtube className="h-5 w-5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Form */}
          <div>
            <div className="rounded-2xl border bg-card p-6 sm:p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">Hubungi Kami</h2>
                  <p className="text-sm text-muted-foreground">
                    Kirim pesan langsung kepada kami
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="nama">Nama Lengkap *</Label>
                  <Input
                    id="nama"
                    value={form.nama}
                    onChange={(e) =>
                      setForm({ ...form, nama: e.target.value })
                    }
                    placeholder="Masukkan nama Anda"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="email@contoh.com"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="subjek">Subjek</Label>
                  <Input
                    id="subjek"
                    value={form.subjek}
                    onChange={(e) =>
                      setForm({ ...form, subjek: e.target.value })
                    }
                    placeholder="Topik pesan Anda"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pesan">Pesan *</Label>
                  <Textarea
                    id="pesan"
                    value={form.pesan}
                    onChange={(e) =>
                      setForm({ ...form, pesan: e.target.value })
                    }
                    placeholder="Tulis pesan Anda di sini..."
                    rows={5}
                    required
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full"
                  size="lg"
                >
                  {submitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Mengirim...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Kirim Pesan
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="mt-10 overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="border-b bg-muted/30 px-5 py-3">
            <h3 className="flex items-center gap-2 font-bold text-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              Lokasi Sekolah
            </h3>
          </div>
          <div className="aspect-[16/9] w-full bg-muted">
            <iframe
              src={mapsEmbed}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Lokasi SD Negeri Harapan Bangsa"
            />
          </div>
        </div>

        {/* CTA */}
        <div className="mt-10 rounded-2xl bg-gradient-to-br from-primary to-emerald-700 p-8 text-center text-primary-foreground">
          <h3 className="text-xl sm:text-2xl font-bold">
            Ingin mendaftar di SD Negeri Harapan Bangsa?
          </h3>
          <p className="mt-2 text-primary-foreground/90 max-w-2xl mx-auto">
            PPDB 2025/2026 telah dibuka. Daftarkan anak Anda sekarang juga!
          </p>
          <Button
            onClick={() => navigate("ppdb")}
            className="mt-5 bg-amber-500 text-white hover:bg-amber-600"
            size="lg"
          >
            Daftar PPDB 2025
          </Button>
        </div>
      </Container>
    </>
  );
}
