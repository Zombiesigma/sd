# Worklog - Website Sekolah SD

Project: Comprehensive elementary school (SD) website with public site + admin dashboard.
Constraint: Single route `/` (SPA with client-side view routing via Zustand).

---
Task ID: 1
Agent: main
Task: Foundation - Prisma schema, seed, theme, layout, images

Work Log:
- Designed full data model for school website
- Writing Prisma schema with all models
- Will push schema and seed demo data

Stage Summary:
- (in progress)

Stage Summary:
- Prisma schema with 15 models (AdminUser, Banner, KategoriBerita, Berita, Pengumuman, Guru, Prestasi, Galeri, KategoriDokumen, Dokumen, SchoolProfile, Statistik, ProgramUnggulan, ActivityLog)
- DB pushed + seeded with realistic demo data (admin user, profile, 6 berita, 5 pengumuman, 12 guru, 9 prestasi, 5 galeri, 7 dokumen, 3 banner, 6 program)
- Admin login: admin@sd-harapanbangsa.sch.id / admin123 (also operator@.../operator123)
- All API routes created: auth, berita, pengumuman, guru, prestasi, galeri, dokumen, banner, profil, statistik, dashboard, upload, users, kategori-*, program, logs, media, file serving, dokumen download
- Green school theme (emerald primary, not indigo/blue) in globals.css with light+dark
- Zustand store at src/store/site.ts (view navigation + admin state)
- API client at src/lib/api.ts (api(), formatDate, timeAgo, slugify, parseJSON, excerpt)
- Auth lib at src/lib/auth.ts (scrypt password hashing, signed cookie session)
- Images generated in /public/images/: hero-school, logo-sekolah, kepala-sekolah, news-1..3, gallery-1..3, campus, prestasi-1

=== INTEGRATION CONTRACT (for subagents) ===

STATE: Zustand store at @/store/site.ts
- useSite() returns: { view, param, adminSection, isAdmin, adminUser, navigate(view, param?), setAdmin(val, user?), setAdminSection(s) }
- view values: 'beranda'|'profil'|'guru'|'guru-detail'|'berita'|'berita-detail'|'pengumuman'|'pengumuman-detail'|'prestasi'|'galeri'|'unduhan'|'kontak'|'ppdb'|'admin-login'|'admin'
- adminSection values: 'dashboard'|'berita'|'pengumuman'|'guru'|'prestasi'|'galeri'|'dokumen'|'banner'|'profil'|'users'|'media'|'logs'
- navigate('berita-detail', slug) for detail pages; read param via useSite(s=>s.param)

API CLIENT: @/lib/api.ts exports api(path, options), formatDate(date, opts?), timeAgo(date), slugify(text), parseJSON(value, fallback), excerpt(text, length?)

API ENDPOINTS (all return JSON; errors throw):
- GET /api/berita?slug=X (detail+views), ?q=X&category=slug&tag=X&sort=latest|popular&limit=N (list), POST create, GET/PUT/DELETE /api/berita/[id]
- GET /api/pengumuman?q=&priority=&limit=, POST, GET/PUT/DELETE /api/pengumuman/[id]
- GET /api/guru?q=&jabatan=, POST, GET/PUT/DELETE /api/guru/[id]
- GET /api/prestasi?type=siswa|guru|sekolah&year=, POST, GET/PUT/DELETE /api/prestasi/[id]
- GET /api/galeri?type=foto|video, POST, GET/PUT/DELETE /api/galeri/[id]
- GET /api/dokumen?q=&category=id, POST, GET/PUT/DELETE /api/dokumen/[id], GET /api/dokumen/[id]/download
- GET /api/banner, GET ?all=true (admin), POST, GET/PUT/DELETE /api/banner/[id]
- GET /api/profil, PUT (admin)
- GET /api/statistik, PUT (admin)
- GET /api/program, POST, PUT/DELETE /api/program/[id]
- GET /api/kategori-berita (with _count.berita), POST, DELETE /api/kategori-berita/[id]
- GET /api/kategori-dokumen (with _count.dokumen), POST, DELETE /api/kategori-dokumen/[id]
- GET /api/dashboard (admin) -> {counts, publishedBerita, draftBerita, recentBerita, topBerita, logs}
- POST /api/auth/login {email,password}, POST /api/auth/logout, GET /api/auth/me -> {session}
- GET /api/users (admin), POST, PUT/DELETE /api/users/[id] (PUT with newPassword+currentPassword for password change)
- POST /api/upload (FormData with 'file') -> {url,name,size,type}
- GET /api/media (admin) -> [{name,url,size,modified}]
- GET /api/logs (admin)
- GET /api/file/[name] serves uploaded files

DATA NOTES:
- Berita: thumbnail (url string), images (JSON string array), tags (comma string), status draft|published|scheduled, category {id,name,slug}, views
- Guru: photo, jabatan, mapel, pendidikan (JSON string array), pengalaman, prestasi (text)
- Prestasi: type siswa|guru|sekolah, level, year, dokumentasi (JSON string array)
- Galeri: type foto|video, items (JSON string array of urls), cover
- Dokumen: fileUrl, fileName, fileSize, fileType, category {id,name}, downloads
- Profil: sejarah, visi, misi, identitas, akreditasi, sambutan, sambutanFoto, kepalaNama, fasilitas (JSON string array of {nama,icon,desc}), mapsEmbed, social links, logo
- Statistik: siswa, guru, kelas, prestasi, alumni

IMAGES in /public/images/: hero-school.png, logo-sekolah.png, kepala-sekolah.png, news-1.png, news-2.png, news-3.png, gallery-1.png, gallery-2.png, gallery-3.png, campus.png, prestasi-1.png

UI RULES:
- Use shadcn/ui components from @/components/ui/* (all exist). Lucide icons from lucide-react.
- Footer MUST be sticky to bottom: public layout wrapper = <div className="min-h-screen flex flex-col">, main = <main className="flex-1">, footer has mt-auto OR just placed after main in flex col (flex-1 on main pushes footer down).
- Responsive: mobile-first, use sm:/md:/lg: prefixes. Mobile nav uses Sheet.
- Green theme already set (bg-primary, text-primary-foreground etc). Do NOT use indigo/blue.
- Toasts: import { toast } from 'sonner' for notifications.
- For images use next/image OR plain <img>. Plain <img> is fine and simpler for dynamic URLs.

TASKS:
- Task ID 2 (subagent): Public site components in src/components/site/
- Task ID 3 (subagent): Admin components in src/components/admin/

---
Task ID: 3-a
Agent: full-stack-developer (admin core)
Task: Build admin core (Login, AdminApp, Dashboard, BeritaMgmt, PengumumanMgmt)

Work Log:
- Read worklog integration contract, shared.tsx helpers, store/site.ts, lib/api.ts, and relevant API routes (auth, berita, pengumuman, dashboard, kategori-berita, logs)
- Inspected shadcn/ui components (dialog, sheet, select, table, card, badge, button, input, textarea, scroll-area, tabs) to use correct props
- Created Login.tsx: 2-col full-screen layout — left emerald gradient brand panel with logo + tagline + stats; right form with email/password (show/hide toggle), validation, demo credential hint box with auto-fill, back-to-beranda link, sonner toast on error/success, setAdmin + navigate('admin') on success
- Created AdminApp.tsx: session verification via /api/auth/me on mount (shows spinner, falls back to Login if no session); responsive shell with desktop sidebar (grouped nav: Utama/Konten/Tampilan/Sistem) + mobile Sheet sidebar; topbar with section title, Lihat Situs button, user pill (name + role), logout (POST /api/auth/logout); section router via switch on adminSection importing all 12 module components
- Created Dashboard.tsx: 6 stat cards (berita/pengumuman/guru/galeri/dokumen/prestasi) with colored icon chips, Status Berita card (published vs draft + total users + banner count), recharts area chart with 7-day deterministic demo visitor data (gradient fills, totals summary, "Demo" badge), Berita Terbaru table (status badge, views, date), Berita Terpopuler top-5 ranking with medal styling, Aktivitas Terbaru log feed (user, action badge, time-ago)
- Created BeritaMgmt.tsx: AdminHeader + Tambah Berita button, filters (search input + status Tabs + category Select), table (thumbnail/title+author/category badge/status/views/date/actions), Create/Edit Dialog with scrollable form (judul, slug auto-derived via useMemo from title with manual override, excerpt, content, ImageUploader thumbnail, MultiImageUploader additional images, kategori select, tags input, status select with scheduled datetime field, SEO title/desc), footer with Save Draft + Publish buttons, ConfirmDelete
- Created PengumumanMgmt.tsx: AdminHeader + Tambah Pengumuman, search + priority Tabs filter, table (title+excerpt preview/priority badge/status badge/lampiran link/date/actions), Create/Edit Dialog (judul, content textarea, FileUploader lampiran, priority select with hint for penting, status select), Save button, ConfirmDelete
- Refactored berita auto-slug from useEffect+setState (lint error) to useMemo derived value with slugOverride pattern
- Cleaned unused imports (SearchInput, api)
- Ran lint: my files all pass; only remaining issues are in shared.tsx (not mine) and site/Guru.tsx (Task 2's file)

Stage Summary:
- Files created (all 'use client'): src/components/admin/{Login,AdminApp,Dashboard,BeritaMgmt,PengumumanMgmt}.tsx
- Work record written to /agent-ctx/3-a-admin-core.md
- Key decisions: derived slug (no setState-in-effect), grouped sidebar nav with scroll-area, session verification on AdminApp mount, recharts area chart with deterministic demo visitor data + "Demo" badge, dialog forms use ScrollArea for long content, emerald/green theme throughout (no indigo/blue), responsive mobile sidebar via Sheet, all mutations use useResource hook + reload() + local setData update for optimistic UX
- AdminApp imports the 9 modules from Task 3-b by exact names (./GuruMgmt, ./PrestasiMgmt, ./GaleriMgmt, ./DokumenMgmt, ./BannerMgmt, ./ProfilMgmt, ./UsersMgmt, ./MediaMgmt, ./LogsMgmt) — these will resolve once Task 3-b completes

---
Task ID: 3-b
Agent: full-stack-developer (admin modules)
Task: Build admin management modules (Guru, Prestasi, Galeri, Dokumen, Banner, Profil, Users, Media, Logs)

Work Log:
- Read integration contract in worklog.md and `src/components/admin/shared.tsx` to learn exact signatures of `useFetch`, `useResource`, `uploadFile`, `AdminHeader`, `SearchInput`, `ConfirmDelete`, `StatusBadge`, `ImageUploader`, `MultiImageUploader`, `FileUploader`, `TableSkeleton`, `AdminEmpty`.
- Inspected Prisma schema and API route handlers (guru, prestasi, galeri, dokumen, kategori-dokumen, banner, profil, statistik, program, users, upload, media, logs, auth/me). Confirmed: responses are raw (not `{data}`-wrapped); session = `{userId, role, name}`; adminUser store only has `{name, role}`.
- Created 9 admin modules in `src/components/admin/` (all `'use client'`, default exports):
  1. `GuruMgmt.tsx` — card grid + search + jabatan filter; dialog with ImageUploader, Textarea pendidikan (one entry per line → JSON array string).
  2. `PrestasiMgmt.tsx` — table with type filter chips; dialog with Select tipe/level + MultiImageUploader (dokumentasi stored as JSON string array).
  3. `GaleriMgmt.tsx` — album cards; dialog handles foto (MultiImageUploader) or video (multi-URL add list); items as JSON string array.
  4. `DokumenMgmt.tsx` — table + collapsible Kategori manager (POST/DELETE `/api/kategori-dokumen`); FileUploader for upload; reloads kategori via dep key.
  5. `BannerMgmt.tsx` — sortable banner cards with up/down reordering (PUT swap); Switch for active state.
  6. `ProfilMgmt.tsx` — 5 Tabs: Profil Utama | Sejarah & Sambutan | Visi/Misi & Fasilitas (dynamic list editor with icon Select) | Statistik | Program Unggulan (CRUD via `/api/program`).
  7. `UsersMgmt.tsx` — table + 3 dialogs (create / edit / change-password). Fetches `/api/auth/me` for self identification to disable self-delete; super_admin can change other users' passwords without `currentPassword`.
  8. `MediaMgmt.tsx` — drag-drop upload, file grid (image preview / file icon), copy-URL + download + preview Dialog.
  9. `LogsMgmt.tsx` — read-only scrollable log table with colored action badges + search.
- Ran `bunx eslint` on all 9 files — clean (no errors, no warnings). Pre-existing error in `src/components/site/Guru.tsx` is not in this task's scope.

Stage Summary:
- Files created in `src/components/admin/`: GuruMgmt.tsx, PrestasiMgmt.tsx, GaleriMgmt.tsx, DokumenMgmt.tsx, BannerMgmt.tsx, ProfilMgmt.tsx, UsersMgmt.tsx, MediaMgmt.tsx, LogsMgmt.tsx.
- All dialogs manage form state with useState (reset on close); mutations use `useResource` (create/update/remove with toast + refetch).
- JSON-string-array fields (pendidikan, dokumentasi, galeri items, fasilitas) serialize via JSON.stringify on save and parseJSON on edit.
- DokumenMgmt reloads kategori list after add/delete via `catReloadKey` dep state passed to `useFetch`.
- BannerMgmt swaps order via two parallel PUTs.
- UsersMgmt uses `/api/auth/me` to detect current user (store lacks userId) and disables self-delete; super_admin bypass for current-password requirement.
- ProfilMgmt single `saveProfil` always re-serializes fasilitas array; program tab has separate CRUD dialog + ConfirmDelete.
- All pages handle loading (TableSkeleton), empty (AdminEmpty), and error (toast) states. Green emerald theme, no indigo/blue. Mobile responsive (grids collapse, compact action buttons).

---
Task ID: 2
Agent: full-stack-developer (public site)
Task: Build public site components

Work Log:
- Read worklog integration contract, store, api client, shared.tsx, seed data, and shadcn/ui primitives (carousel, tabs, sheet, dialog, button, badge, etc.)
- Created 12 'use client' components in src/components/site/: Navbar, Footer, Beranda, Profil, Guru, Berita, Pengumuman, Prestasi, Galeri, Unduhan, Kontak, Ppdb
- Wrote Navbar with sticky top + info bar + desktop nav + mobile Sheet + PPDB/Admin buttons
- Wrote Footer with school info fetched from /api/profil, quick links, layanan, social, bottom copyright bar (mt-auto sticky)
- Wrote Beranda (HOME) with 8 sections: Hero carousel (auto-rotate, /api/banner), Sambutan Kepala Sekolah (/api/profil), Statistik with IntersectionObserver-triggered count-up (/api/statistik), Program Unggulan with icon lookup (/api/program), Berita Terbaru 3-col grid (/api/berita?limit=3&status=published), Pengumuman Penting list (/api/pengumuman?limit=4), Prestasi Sekolah cards (/api/prestasi?type=sekolah&limit=4), CTA green band with PPDB/Kontak/Profil buttons. Framer Motion entrance animations throughout.
- Wrote Profil with 7 tabs (Sejarah, Visi & Misi, Identitas, Akreditasi with A badge, Struktur, Sambutan, Fasilitas with icon lookup) fetching /api/profil
- Wrote Guru with list (search + responsive grid + photo fallback) and detail (bio + pendidikan list + pengalaman + prestasi) using key={param} remount pattern
- Wrote Berita with list (search, category chips, popular sidebar, 6-per-page pagination) and detail (content split by \n, image gallery lightbox, tags, related articles, sidebar) using key={param}
- Wrote Pengumuman with list (search + priority filter) and detail (content, attachment download)
- Wrote Prestasi with Semua/Siswa/Guru/Sekolah tabs, count summary, trophy/medal/award icons by level, dokumentasi thumbnail lightbox
- Wrote Galeri with Foto/Video tabs, album Dialog lightbox showing all items, YouTube iframe embed for video albums, single-image lightbox overlay
- Wrote Unduhan with search + category filter, file-type icons (PDF/doc/xls/img), download counter via /api/dokumen/[id]/download
- Wrote Kontak with contact info (address/phone/email/website/hours), simulated Hubungi Kami form with sonner toast success, Google Maps iframe embed
- Wrote Ppdb conversion page: hero with stats, benefits grid, persyaratan numbered list, tahapan timeline (alternating layout), jadwal table, kontak panitia
- Fixed lint errors: removed setState calls from inside useEffect bodies in Guru/Berita/Pengumuman detail components by using key={param} remount pattern (initial useState(true) loading state is fresh on remount)
- Used IntersectionObserver for statistik count-up trigger; used active flag + cleanup in all async effects
- Verified bun run lint is clean (0 errors, 1 warning that's in admin/shared.tsx — not my file)
- Verified dev server compiles and serves / with 200

Stage Summary:
- 12 files created in src/components/site/, all 'use client', all using shared Zustand store for SPA navigation
- All required APIs consumed: /api/banner, /api/profil, /api/statistik, /api/program, /api/berita, /api/pengumuman, /api/guru (list+detail), /api/prestasi, /api/galeri, /api/dokumen (+download), /api/kategori-berita, /api/kategori-dokumen
- Detail pages (Guru, Berita, Pengumuman) switch on useSite view and use key={param} to remount on param change — clean lint pattern
- Mobile-first responsive design; emerald green theme maintained (amber accent for PPDB CTAs, no indigo/blue)
- Framer Motion animations on Beranda sections and Ppdb
- Skeletons and EmptyState used throughout for loading/empty UX
- Work record saved to /agent-ctx/2-full-stack-developer-public-site.md
- page.tsx, layout.tsx, globals.css, store, lib, and shared.tsx NOT modified (per task constraints)

---
Task ID: 7 + 8
Agent: main
Task: Integration + Agent Browser self-verification

Work Log:
- Wrote page.tsx orchestrator (default imports for all components)
- Fixed admin/shared.tsx lint warning (unused eslint-disable)
- Lint: 0 errors, 0 warnings (clean)
- Agent Browser verification:
  * Home page renders all sections (hero carousel, sambutan, statistik, program, berita, pengumuman, prestasi, CTA, footer)
  * News detail view works (related articles + popular sidebar)
  * Guru list (search + cards) + detail view (pendidikan/pengalaman/prestasi) works
  * Admin login flow works (auto-fill demo creds -> dashboard)
  * Admin dashboard renders stats + recent berita table + activity
  * Berita management: filters, table, create dialog with all fields (thumbnail, multi-image, category, tags, status, SEO)
  * Mobile menu (Sheet) works on 390px viewport
  * Footer correctly positioned at bottom (flex-col + flex-1 main)
  * All API routes return 200 (no runtime errors in dev.log)
- VLM visual check on home screenshot: "Strong, user-friendly design", green theme consistent, no broken images, intuitive navigation

Stage Summary:
- Project COMPLETE and browser-verified.
- Admin demo login: admin@sd-harapanbangsa.sch.id / admin123
- Single route / serves entire SPA (public + admin)

---
Task ID: F1-F5
Agent: main
Task: Migrate database from Prisma/SQLite to Firebase Firestore

Work Log:
- Installed `firebase` package (v12.15.0)
- Created src/lib/firebase.ts (singleton init with user-provided config) and src/lib/firestore.ts (data-access helpers: listAll, getById, getByField, create, update, remove, count, incrementField, upsert, clearCollection, attachCategory)
- Rewrote auth.ts (logActivity uses Firestore) and auth/login route (Firestore admin_users lookup + auto-bootstrap super admin)
- Rewrote ALL content API routes to Firestore: berita, pengumuman, guru, prestasi, galeri, dokumen (+download), banner, kategori-berita (+_count), kategori-dokumen (+_count), profil (singleton upsert), statistik (singleton upsert), program, dashboard, users (+password change), logs
- Search/filter done in JS (fetch all + filter) to avoid Firestore composite-index requirements (small dataset)
- Single-field equality lookups (getByField) use Firestore where+limit (auto-indexed)
- Wrote scripts/seed-firebase.ts (clears all collections then populates full demo data) + added `bun run seed:firebase` script
- Frontend completely unchanged (API contracts identical)
- Lint: 0 errors, 0 warnings
- Agent Browser: app renders gracefully with empty states, no console errors

BLOCKER (user action required):
- Firestore backend returns PERMISSION_DENIED: "Cloud Firestore API has not been used in project website-sd-2a3bb before or it is disabled"
- The user must: (1) enable Cloud Firestore API, (2) create a Firestore database instance, (3) set security rules to allow read/write (test mode), then run `bun run seed:firebase`
- Until then, all reads return [] and writes only hit local offline cache (not persisted)

Stage Summary:
- Database layer fully migrated to Firebase Firestore (client SDK, server-side singleton)
- All 14 collections mapped: admin_users, school_profile, statistik, program_unggulan, kategori_berita, kategori_dokumen, berita, pengumuman, guru, prestasi, galeri, dokumen, banner, activity_logs
- App is Firestore-ready; awaiting user to enable Firestore in their project + re-run seed
