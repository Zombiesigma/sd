# Task 3-a — Admin Core (Login, AdminApp, Dashboard, BeritaMgmt, PengumumanMgmt)

## Files created
- `src/components/admin/Login.tsx` — full-screen 2-col login (emerald gradient brand panel + form)
- `src/components/admin/AdminApp.tsx` — admin shell + section router (sidebar Sheet on mobile, topbar with logout, /api/auth/me session verify)
- `src/components/admin/Dashboard.tsx` — 6 stat cards, berita status card, recharts visitor area chart (demo data), recent berita table, top berita list, recent activity
- `src/components/admin/BeritaMgmt.tsx` — full berita CRUD with filters (search/status/category), table, dialog form (title/slug/excerpt/content/thumbnail/multi-image/category/tags/status/scheduled/SEO), ConfirmDelete
- `src/components/admin/PengumumanMgmt.tsx` — full pengumuman CRUD with search + priority tabs, table, dialog form (title/content/lampiran/priority/status), ConfirmDelete

## Imports AdminApp expects from Task 3-b
- `./GuruMgmt`, `./PrestasiMgmt`, `./GaleriMgmt`, `./DokumenMgmt`, `./BannerMgmt`, `./ProfilMgmt`, `./UsersMgmt`, `./MediaMgmt`, `./LogsMgmt`
- Each should be a default export from its file in `src/components/admin/`

## Notes
- Lint passes for my files (remaining lint issues are in `shared.tsx` and `site/Guru.tsx` — not mine)
- No state-in-effect errors in my code (used `useMemo` for derived slug)
- Green emerald theme, no indigo/blue
- All use `useSite` store + `api` client + shared helpers (`useFetch`, `useResource`, `AdminHeader`, `StatusBadge`, `ImageUploader`, `MultiImageUploader`, `FileUploader`, `ConfirmDelete`, `TableSkeleton`, `AdminEmpty`)
