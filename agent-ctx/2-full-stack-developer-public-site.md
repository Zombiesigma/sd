# Task 2 — full-stack-developer (public site)

## Scope
Built all 12 client-side public site components for SD Negeri Harapan Bangsa in `src/components/site/`. Each is a `'use client'` component using the shared Zustand store (`@/store/site`) for SPA navigation, the `api` client from `@/lib/api`, and shadcn/ui primitives. No new routes created.

## Files created
- `Navbar.tsx` — sticky top nav with info bar, desktop links, mobile Sheet, PPDB + Admin buttons
- `Footer.tsx` — school info, quick links, layanan, social, bottom bar (sticky bottom via `mt-auto`)
- `Beranda.tsx` — home page with 8 sections: Hero carousel, Sambutan, Statistik (count-up), Program Unggulan, Berita Terbaru, Pengumuman, Prestasi, CTA
- `Profil.tsx` — 7-tab page (Sejarah, Visi & Misi, Identitas, Akreditasi, Struktur, Sambutan, Fasilitas)
- `Guru.tsx` — list (search + grid) + detail (bio, pendidikan, prestasi); switches via `view`
- `Berita.tsx` — list (search, category chips, popular sidebar, pagination) + detail (content, gallery, tags, related, sidebar)
- `Pengumuman.tsx` — list (search + priority filter) + detail (content, attachment download)
- `Prestasi.tsx` — tabs (Semua/Siswa/Guru/Sekolah), trophy cards, count summary, dokumentasi thumbnails with lightbox
- `Galeri.tsx` — Foto/Video tabs, album Dialog with image grid + single-image lightbox + YouTube iframe embeds
- `Unduhan.tsx` — search + category filter, document cards with file-type icons, download counter
- `Kontak.tsx` — contact info, simulated form (sonner toast), Google Maps embed, operating hours
- `Ppdb.tsx` — conversion-focused landing: hero, benefits grid, persyaratan, tahapan timeline, jadwal table, kontak panitia

## Key decisions
- All navigation via `useSite(s => s.navigate)` — no router usage. Active link detection covers detail views (e.g. `guru-detail` highlights `Guru`).
- Framer Motion for Beranda/Ppdb entrance animations.
- Image fallbacks via `ImageWithFallback` for teacher photos; news thumbnails fallback through `/images/news-{1,2,3}.png`.
- `parseJSON` for guru pendidikan, berita images, prestasi dokumentasi, galeri items, profil fasilitas.
- For list+detail components (Guru/Berita/Pengumuman), the detail subcomponent is mounted with `key={param}` so the parent remounts cleanly when the user clicks a related item — avoids the `react-hooks/set-state-in-effect` lint rule by relying on initial `useState(true)` for loading.
- All async effects use an `active` flag with cleanup to prevent setState-after-unmount warnings.
- PPDB button uses amber accent (not blue/indigo) consistent with the emerald green theme.
- Mobile-first responsive design throughout; mobile nav uses shadcn Sheet.

## Lint
`bun run lint` is clean for all 12 public-site files. (One remaining warning is in `src/components/admin/shared.tsx` which is task 3's file.)
