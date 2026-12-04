# Dokumentasi — Formulir Pengiriman (Fase Frontend)

Status: **Fase 1 (FE) selesai**. Data belum disimpan ke database; server action baru memvalidasi lalu mengembalikan status sukses.

---

## 1. Ringkasan

Aplikasi web sederhana berisi satu formulir:

- **Nama** (wajib)
- **File PPT** (opsional, maks 10 MB)
- **Text** (opsional, minimal 50 karakter)

Aturan kirim: selain nama, harus ada **salah satu** — file PPT valid **atau** teks minimal 50 karakter.

## 2. Stack

- Next.js 16.5.0 (App Router, Turbopack)
- React 19.3.1 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/turbopack`)
- Server Action untuk submit
- Tanpa library validasi/komponen tambahan (validator ditulis manual)

## 3. Struktur file

```
app/
  layout.tsx              # metadata, lang="id", kelas font
  page.tsx                # halaman utama (server component)
  actions.ts              # server action submitForm (validasi server)
  globals.css             # @font-face Helvetica, token tema, .glass-card
components/
  submission-form.tsx     # form (client component)
lib/
  validation.ts           # LIMITS, validator, tipe ActionState/FieldErrors
public/fonts/             # Helvetica.ttf, -Bold, -Oblique, -BoldOblique, dll
next.config.ts            # bodySizeLimit server action = 12mb
```

## 4. Alur submit

1. User submit form → `handleSubmit` di `components/submission-form.tsx`.
2. `new FormData(form)` dibaca, file diambil dari input.
3. `validateSubmission()` dari `lib/validation.ts` dijalankan di client:
   - kalau ada error → tampilkan inline, submit dibatalkan (`preventDefault`).
4. Kalau lolos → `submitForm(formData)` (server action) dipanggil dalam `useTransition`
   sehingga tombol menampilkan state **"Mengirim…"**.
5. Server action memvalidasi **ulang dari nol** memakai validator yang sama.
6. Sukses → form di-reset, file input dibersihkan, banner hijau tampil.
   Gagal → error dari server ditampilkan per field.

## 5. Aturan validasi

| Field | Aturan | Pesan error |
|---|---|---|
| Nama | wajib, maks 100 char (di-`trim`) | "Nama wajib diisi." / "Nama maksimal 100 karakter." |
| File | opsional; ekstensi `.ppt`/`.pptx`; maks 10 MB; tidak boleh 0 byte | "File harus berformat .ppt atau .pptx." / "Ukuran file maksimal 10 MB." |
| Text | opsional; kalau diisi min 50, maks 5.000 char | "Teks minimal 50 karakter (sekarang N)." / "Teks maksimal 5.000 karakter." |
| Kombinasi | file valid **atau** text ≥ 50 wajib ada | "Isi salah satu: lampirkan file PPT atau tulis teks minimal 50 karakter." |

Catatan: teks yang diisi 1–49 karakter tetap dianggap error meskipun ada file, supaya data teks yang masuk tidak setengah jadi.

## 6. Keamanan yang sudah diterapkan

- **Validasi server-side** — client hanya untuk UX; server tidak mempercayai input client.
- **Batas body Server Action** dinaikkan ke `12mb` agar upload 10 MB tidak ditolak default 1 MB.
- **Tidak ada `dangerouslySetInnerHTML`** — semua output lewat JSX (auto-escape).
- **File belum disentuh storage**, jadi belum ada risiko path traversal; rencana fase 2: simpan di luar `public/` dengan nama acak + cek magic bytes.
- **Error ditampilkan sebagai teks**, bukan HTML.
- Attribute `accept` pada file input hanya bantuan UX, bukan keamanan (validasi ekstensi tetap dijalankan di server).

## 7. Styling & desain

- Font: **Helvetica** self-hosted dari `public/fonts/` via `@font-face` (400/700, normal/italic), fallback `"Helvetica Neue", Arial, sans-serif`. `font-display: swap`.
- Prinsip yang dipakai: tipografi dengan tracking negatif di heading, satu lapisan kartu translusen (`.glass-card`), feedback instan saat tombol ditekan, dan gerakan mikro 150ms.
- Aksesibilitas: `aria-invalid`, `aria-describedby`, `role="alert"` untuk error, `role="status"` + `aria-live` untuk sukses, focus ring jelas.
- Media queries: `prefers-reduced-transparency`, `prefers-contrast: more`, dan `motion-safe:` untuk animasi.
- Dark mode mengikuti `prefers-color-scheme`.

## 8. Cara menjalankan

```bash
npm run dev     # http://localhost:3000
npm run build   # production build
npm start       # jalankan hasil build
```

## 9. Hasil pengujian

Diuji end-to-end dengan Edge headless (Chrome DevTools Protocol) pada dev server dan production build:

| Skenario | Hasil |
|---|---|
| Nama + teks ≥ 50 char | lolos, banner sukses, form reset |
| Nama + teks < 50 char | error inline |
| Nama saja (file & teks kosong) | error "Isi salah satu…" |
| Nama kosong | error "Nama wajib diisi." |
| Nama + file `.pptx` valid | lolos tanpa teks |
| Nama + file `.pdf` | error ekstensi |
| Nama + file `.pptx` > 10 MB | error ukuran |

Juga lolos `tsc --noEmit`, ESLint, dan `next build` tanpa error. Font terverifikasi termuat (`document.fonts.check` = true).

## 10. Roadmap

### Fase 2 — Database & penyimpanan file

Skema usulan:

```ts
type Submission = {
  id: string;          // crypto.randomUUID()
  name: string;
  text: string | null;
  filePath: string | null;  // nama file acak di storage privat
  fileName: string | null;  // nama asli untuk info/export
  fileSize: number | null;
  fileType: string | null;
  createdAt: string;
};
```

Belum diputuskan: **SQLite lokal** (`better-sqlite3`) atau **MongoDB Atlas** (ada `atlas-credentials.env` di root, belum dibaca/dipakai).

Yang perlu ditambahkan saat fase 2:

- Simpan file di folder privat (mis. `storage/uploads/`), **bukan** `public/`.
- Nama file acak (`crypto.randomUUID() + ekstensi`) untuk mencegah tabrakan/path traversal.
- Verifikasi **magic bytes**: `.pptx` = ZIP (`50 4B 03 04`), `.ppt` = OLE (`D0 CF 11 E0`).
- Rate limit submit per IP.
- Jangan pernah menyajikan file upload tanpa otorisasi.

### Fase 3 — Export Excel

- Route handler `GET /api/export` yang membaca semua baris DB.
- Pakai `exceljs` (hindari `xlsx` yang punya riwayat CVE).
- Escape **formula injection**: sel yang diawali `=`, `+`, `-`, `@` diberi prefix `'`.
- Set header `Content-Disposition: attachment` dan nama file dengan tanggal.
- Pertimbangkan proteksi sederhana (token/login) karena data berisi nama dan file user.

## 11. Batasan saat ini

- Data submit **belum tersimpan** — server action hanya mengembalikan sukses.
- Belum ada autentikasi maupun rate limiting.
- Belum ada halaman daftar/riwayat submission.
- File belum diverifikasi isinya (baru ekstensi + ukuran).
