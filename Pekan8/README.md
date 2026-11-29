# Resep Dahar (Pekan 8)

Aplikasi katalog resep berbasis React yang mengambil data dari [TheMealDB](https://www.themealdb.com/api/json/v1/1). Tersedia hero, daftar kategori, pencarian meal dengan filter A–Z, sorting, pagination, daftar bahan, detail bahan, serta detail meal dengan instruksi dan video tutorial YouTube. Meal favorit beserta catatan disimpan di LocalStorage.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173/pekan8/
npm test         # Vitest
npm run lint     # ESLint
npm run build    # TypeScript + Vite
```

## Rute

| Rute                            | Halaman                                      |
| ------------------------------- | -------------------------------------------- |
| `/`                             | Beranda: hero dan kategori                   |
| `/categories/:name`             | Detail kategori dan daftar meal              |
| `/meals?q=&letter=&sort=&page=` | Pencarian, filter huruf, sorting, pagination |
| `/ingredients`                  | Daftar bahan                                 |
| `/ingredients/:name`            | Detail bahan dan daftar meal                 |
| `/meals/:id`                    | Detail meal, bahan, instruksi, video YouTube |

Rute bersarang di `AppLayout` memakai React Router dengan client-side routing. Navigasi anti-reload memakai `Link`/`NavLink`.

## State

- Local state: menu mobile di `AppLayout`.
- Global state: `FavoritesProvider` (Context API) untuk favorit + catatan.
- Server state: `useApiData` untuk data TheMealDB (loading, error, reload).
- URL state: `useSearchParams` untuk `q`, `letter`, `sort`, `page`.
- Form state: Formik + Yup pada modal catatan favorit.

## Struktur

```
src/
  components/   Komponen reusable (kartu, layout, kontrol, modal, video)
  context/      FavoritesProvider + useFavorites
  hooks/        useApiData, useDebouncedValue
  lib/          Axios client, YouTube ID, format tanggal
  pages/        Enam halaman + 404
  services/     Semua pemanggilan TheMealDB
  storage/      Baca/tulis LocalStorage favorit
  types.ts      Tipe data
  validation.ts Skema Yup catatan
```

Custom hook `useApiData` menangani loading/error, mengabaikan respons lama, dan menyediakan `reload`. `useDebouncedValue` menunda filter pencarian.

## API

Base URL: `https://www.themealdb.com/api/json/v1/1`

Endpoint dipakai: `/categories.php`, `/list.php?i=list`, `/filter.php?c=`, `/filter.php?i=`, `/lookup.php?i=`, `/search.php?f=`.

Karena `search.php?f` hanya menerima satu huruf, pencarian `q` mengambil data huruf awal lalu difilter di sisi klien dengan `String.includes` (tanpa regex).

## Favorit dan Catatan

Kunci LocalStorage: `meal-catalog.favorites.v1`. Favorit disimpan sebagai `{ id, meal, note, addedAt }`. Tombol favorit menyimpan cepat; tombol "Catatan" membuka modal Formik dengan validasi Yup (3–200 karakter).

## Publikasi

Docker image berisi build Vite + nginx dengan SPA fallback (`try_files $uri $uri/ /index.html`) agar rute dinamis tetap bisa dibuka langsung. Gateway nginx mem-proxy `/pekan8/` ke service `pekan8`.

Diaz Adriansyah · 1247050083

