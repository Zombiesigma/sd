# Task 3-b Work Record

Task ID: 3-b
Agent: full-stack-developer (admin modules)
Task: Build admin management modules (Guru, Prestasi, Galeri, Dokumen, Banner, Profil, Users, Media, Logs)

## Work Log
1. Read `/home/z/my-project/worklog.md` to understand the integration contract (state store, API client, endpoints, data shapes).
2. Read `src/components/admin/shared.tsx` to learn the reusable helpers' exact signatures: `useFetch`, `useResource`, `uploadFile`, `AdminHeader`, `SearchInput`, `ConfirmDelete`, `StatusBadge`, `ImageUploader`, `MultiImageUploader`, `FileUploader`, `TableSkeleton`, `AdminEmpty`.
3. Inspected Prisma schema (`prisma/schema.prisma`) and several API route handlers (guru, profil, statistik, banner, program, kategori-dokumen, users, upload, media, logs, auth/me) to confirm: response shape is the raw data (not wrapped in `{data:}`); session shape is `{userId, role, name}`; adminUser store only has `{name, role}`.
4. Created 9 admin management components in `src/components/admin/`:
   - `GuruMgmt.tsx` — teacher cards grid + search + jabatan filter, dialog with ImageUploader/Textarea pendidikan (one entry per line → JSON array string).
   - `PrestasiMgmt.tsx` — table view, type filter chips, dialog with Select tipe/level, MultiImageUploader for dokumentasi (JSON array).
   - `GaleriMgmt.tsx` — album cards, type filter, dialog with foto (MultiImageUploader) or video (multi-URL add list), items stored as JSON string.
   - `DokumenMgmt.tsx` — table + collapsible kategori manager (add/delete via `/api/kategori-dokumen`), FileUploader for file.
   - `BannerMgmt.tsx` — sortable banner cards with up/down reordering (PUT swap), Switch for active state.
   - `ProfilMgmt.tsx` — 5 tabs: Profil Utama, Sejarah & Sambutan, Visi/Misi/Fasilitas (dynamic list editor with icon Select), Statistik, Program Unggulan (CRUD via `/api/program`).
   - `UsersMgmt.tsx` — table + 3 dialogs (create, edit, change-password). Reads `/api/auth/me` for currentUserId to prevent self-delete; super_admin can change other users' passwords without current password.
   - `MediaMgmt.tsx` — drag-drop upload, image grid with copy-URL + download, preview Dialog.
   - `LogsMgmt.tsx` — scrollable log table with colored action badges, search.
5. Ran `bunx eslint` on all 9 admin files — clean (no errors, no warnings).
6. Verified dev server compiles cleanly.

## Stage Summary
### Files created (all in `src/components/admin/`)
- `GuruMgmt.tsx`
- `PrestasiMgmt.tsx`
- `GaleriMgmt.tsx`
- `DokumenMgmt.tsx`
- `BannerMgmt.tsx`
- `ProfilMgmt.tsx`
- `UsersMgmt.tsx`
- `MediaMgmt.tsx`
- `LogsMgmt.tsx`

### Key decisions
- All dialogs use `useState`-managed forms; reset when dialog closes via the `onOpenChange` handler.
- `pendidikan` (guru), `dokumentasi` (prestasi), `items` (galeri), and `fasilitas` (profil) are all stored as JSON string arrays / array of objects per the data contract.
- DokumenMgmt uses a `catReloadKey` state passed as `useFetch` dep so the kategori list reloads after add/delete.
- BannerMgmt swaps order numbers via two parallel PUTs to `/api/banner/[id]`.
- ProfilMgmt reuses a single `saveProfil` PUT that always serializes `fasilitas` array to JSON string; tab navigation is independent of save.
- UsersMgmt fetches `/api/auth/me` to identify self (the store's `adminUser` lacks `userId`); uses `useSite` to show current user's name/role in the header.
- Green theme (emerald) primary used throughout; no indigo/blue.
- Mobile responsive: grids collapse, action buttons compact on small screens.
- Every list page handles loading (TableSkeleton), empty (AdminEmpty), and error (via toast from useResource) states.
