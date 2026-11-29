# MyKegiatan — Pekan 7

Aplikasi daftar kegiatan berbasis React dengan tampilan kalender ala Google Calendar. Satu route, tanpa router. CRUD kegiatan lewat modal dialog.

Nama: Diaz Adriansyah · NIM: 1247050083

## Fitur

- Kalender bulan/minggu/hari (`react-big-calendar`) dengan localizer bahasa Indonesia (`date-fns`).
- Kartu kegiatan bisa di-drag ke tanggal/jam lain; waktu mulai dan selesai otomatis diperbarui. Juga bisa di-resize di view minggu/hari.
- Klik tanggal kosong → tambah kegiatan; klik kegiatan → edit.
- Modal dialog untuk tambah, edit, dan hapus kegiatan.
- Formik + Yup untuk state form dan validasi (judul wajib, waktu selesai setelah waktu mulai).
- Pencarian judul dan filter status (semua / rencana / selesai).
- Daftar agenda di samping kalender, klik "Lihat di kalender" untuk melompat ke tanggal.
- Statistik kegiatan.
- Data disimpan di localStorage (`mykegiatan.events`).

## Menjalankan

```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
```

Ditempatkan di sub-path `/pekan7/` (lihat `vite.config.ts`).

## Komponen

| File                                  | Peran                                                                |
| ------------------------------------- | -------------------------------------------------------------------- |
| `src/App.tsx`                         | Parent: state kegiatan, filter, view kalender, modal; event handling |
| `src/components/AppHeader.tsx`        | Navigasi, nama aplikasi, identitas mahasiswa, tombol tambah          |
| `src/components/StatCard.tsx`         | Kartu statistik reusable (props `label`, `value`, `tone`)            |
| `src/components/FilterBar.tsx`        | Input pencarian dan tab filter status                                |
| `src/components/CalendarToolbar.tsx`  | Toolbar kalender: prev/today/next dan pilihan view                   |
| `src/components/KegiatanCalendar.tsx` | Membungkus `Calendar`, memetakan data ke event                       |
| `src/components/KegiatanList.tsx`     | List rendering agenda (`.map()` + `key`)                             |
| `src/components/KegiatanModal.tsx`    | Dialog CRUD berisi form Formik + Yup                                 |

## Konsep React

- **Components**: UI dipecah jadi 7 komponen di `src/components/`.
- **Props**: `App` mengirim data dan callback ke child, mis. `events`, `onSelectEvent`, `onSave`.
- **State (`useState`)**: daftar kegiatan, tanggal, view, query, filter, dan modal.
- **Event Handling**: klik tombol, input search, klik slot/event kalender, submit form.
- **Conditional Rendering**: empty state agenda, tombol hapus hanya saat edit, badge status.
- **List Rendering**: agenda dan opsi kategori dirender dengan `map()` dan `key`.

## Penjelasan singkat

`App` menyimpan satu sumber data (`Kegiatan[]`) dan mewariskannya ke kalender serta daftar agenda. Perubahan apa pun (tambah/edit/hapus) dilakukan lewat modal lalu memperbarui state, yang otomatis tersimpan ke localStorage lewat `useEffect`. Komponen turunan hanya menerima props dan memanggil callback, sehingga reusable dan mudah diuji.

Styling memakai daisyUI + Tailwind. Kalender memakai CSS `react-big-calendar` yang di-override memakai token warna daisyUI.

## Publikasi

Build statis di `dist/` dengan `base: '/pekan7/'`. Service `pekan7` di `docker-compose.yml` disajikan nginx dan diproxy di `/pekan7/`; tautan tersedia di website pribadi (`/pekan7/`).

