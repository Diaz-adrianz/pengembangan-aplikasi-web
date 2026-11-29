# Pekan 6 — Manajemen Tugas Kuliah

Aplikasi web sederhana untuk mencatat tugas kuliah. Dibuat dengan **React + TypeScript + Vite**, styling **daisyUI**, form **Formik + Yup**, dan penyimpanan data di **localStorage** browser.

- Website: `https://paw.adrianz.me/pekan6/`
- Repository: `https://github.com/Diaz-adrianz/pengembangan-aplikasi-web/tree/main/Pekan6`

## Fitur

- Menampilkan daftar tugas kuliah.
- Menambah tugas (judul, mata kuliah, tenggat) dengan validasi Formik + Yup.
- Mengedit dan menghapus tugas.
- Menandai status **Belum Selesai / Selesai** lewat checkbox.
- Filter daftar: semua, belum, selesai.
- Indikator lewat tenggat.
- Data tersimpan otomatis di localStorage.
- Tampilan responsif dengan daisyUI.

## Menjalankan

```bash
npm install
cp .env.example .env
npm run dev      # dev server + HMR
npm run build    # cek tipe (tsc -b) lalu bundling ke dist/
npm run preview  # menjalankan hasil build
npm run lint     # ESLint
```

## Struktur

```
src/
  App.tsx        # UI + state aplikasi
  validation.ts  # schema Yup untuk form Formik
  types.ts       # interface, type alias, union, generic
  storage.ts     # baca/tulis localStorage
  index.css      # Tailwind + daisyUI
  main.tsx       # entry point React
.env.example     # contoh konfigurasi
```

## npm dan package.json

| Kategori          | Contoh                                                                | Kapan dipakai            |
| ----------------- | --------------------------------------------------------------------- | ------------------------ |
| `dependencies`    | `react`, `react-dom`, `formik`, `yup`, `date-fns`, `react-day-picker` | ikut dikirim ke produksi |
| `devDependencies` | `vite`, `typescript`, `eslint`                                        | hanya saat pengembangan  |

Versi memakai **semantic versioning** `major.minor.patch`:

- `^1.2.3` — boleh naik minor dan patch (`1.x.x`), tidak naik major.
- `~1.2.3` — hanya boleh naik patch (`1.2.x`).
- `1.2.3` — versi persis.

Script npm didefinisikan di `package.json` dan dijalankan dengan `npm run <nama>`.

## Formik dan Yup

Form dikelola dengan hook `useFormik` (bukan komponen `<Formik>`), lalu divalidasi schema Yup di `src/validation.ts`:

```ts
const formik = useFormik<TaskInput>({
	initialValues: EMPTY_FORM,
	validationSchema: taskSchema,
	onSubmit: (values, helpers) => {
		// simpan ke localStorage
		helpers.resetForm();
	},
});
```

- `validationSchema` menghubungkan Yup ke Formik.
- `getFieldProps(name)` mengisi `value`, `onChange`, dan `onBlur`.
- `touched` + `errors` dipakai menampilkan pesan error dan class `input-error`.
- `isSubmitting` menonaktifkan tombol saat submit.

Tanggal diformat dengan **date-fns** memakai locale Indonesia (`id`), termasuk tanggal hari ini:

```ts
format(new Date(), 'EEEE, d MMMM yyyy', { locale: id }); // Minggu, 29 November 2026
```

Tenggat pada kartu tugas juga menampilkan sisa waktu relatif memakai `formatDistanceStrict`, misalnya **"3 hari lagi"** atau **"2 jam lagi"**. Tenggat dihitung sampai akhir hari, dan tugas selesai tidak menampilkan hitungan ini.

Input tenggat memakai **react-day-picker** (`DayPicker`) dengan class `react-day-picker` dari daisyUI, dibuka lewat popover, dan memakai locale `id` agar nama bulan serta hari berbahasa Indonesia.

## TypeScript

Contoh penerapan di kode:

| Konsep                  | Lokasi                                                           |
| ----------------------- | ---------------------------------------------------------------- |
| Primitive types         | `MAX_TITLE_LENGTH: number`, `today: string`, `isDone(): boolean` |
| Array                   | `Task[]`, `tasks.filter(...)`                                    |
| Interface               | `interface Task`                                                 |
| Type alias + union type | `type TaskStatus = 'belum' \| 'selesai'`                         |
| Generics sederhana      | `updateItem<T extends { id: number }>(...)`                      |

`tsc -b` melakukan pemeriksaan tipe. Jika ada error tipe, `npm run build` berhenti sebelum bundling.

## Vite

- **Dev server** menyajikan modul ES langsung dengan HMR, jadi perubahan kode langsung terlihat tanpa reload penuh.
- **Build** memakai esbuild untuk transpile cepat dan Rollup untuk menggabungkan modul menjadi berkas produksi di `dist/`.
- `base: '/pekan6/'` di `vite.config.ts` agar aset benar saat dipasang di sub-path.

## Environment variables

```env
VITE_APP_NAME=Tugas Kuliah
VITE_APP_VERSION=1.0.0
```

Diakses lewat `import.meta.env.VITE_APP_NAME`. Aturan penting:

- Hanya variabel berawalan `VITE_` yang diekspos ke browser.
- `.env` masuk `.gitignore`; `.env.example` ikut di-commit sebagai dokumentasi.
- Password/API key rahasia tidak boleh memakai awalan `VITE_` dan tidak boleh di-commit. Untuk data sensitif, gunakan backend/proxy.

## Git dan GitHub

Alur yang dipakai:

```bash
git init
git add .
git commit -m "chore: scaffold Vite + React + TypeScript"

git switch -c feat/tambah-tugas
# ...kerjakan fitur...
git add . && git commit -m "feat: tambah form tugas"

git switch main
git merge feat/tambah-tugas
git push -u origin main
```

Latihan branch kedua dan konflik:

```bash
git switch -c feat/filter-status
# ubah baris yang sama dengan branch lain
git commit -am "feat: filter status"

git switch main
git merge feat/filter-status
# CONFLICT -> edit file, hapus marker <<<<<<< ======= >>>>>>>
git add <file>
git commit
```

Checklist bukti untuk pengumpulan:

- [ ] Minimal 5 commit (`git log --oneline --graph`).
- [ ] Minimal 2 branch (`git branch -a`).
- [ ] Merge branch ke `main`.
- [ ] Screenshot merge conflict dan penyelesaiannya.
- [ ] Pull Request di GitHub (minimal 1, sudah di-merge).
- [ ] `git push` dan `git pull` terlihat di riwayat.
- [ ] `.gitignore` mengabaikan `node_modules`, `dist`, dan `.env`.

## Compiler, transpiler, bundler

- **Compiler** — TypeScript (`tsc`) memeriksa tipe dan melaporkan error sebelum kode dijalankan.
- **Transpiler** — esbuild mengubah TypeScript/JSX menjadi JavaScript yang dipahami browser.
- **Bundler** — Rollup menggabungkan banyak modul, CSS, dan aset menjadi sedikit berkas produksi yang efisien.

## Deploy

Build statis ke `dist/`, lalu sajikan di sub-path `/pekan6/`. Repo ini menyertakan `Dockerfile` (build dengan Node, serve dengan nginx) dan diproxy oleh `nginx.conf` di root project.

