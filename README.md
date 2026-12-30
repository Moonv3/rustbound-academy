# The Rustbound Academy — Chronicles of the Borrow Checker

Akademi Rust berbahasa Indonesia untuk pemula total, dibungkus sebagai cerita bergaya manhwa: panel cerita, ruang baca hangat, lab kode Rust sungguhan, penilaian berbasis bukti, review berjarak, dan Mentor AI opsional.

> **Status konten (jujur):** seluruh 16 modul (M0–M15, termasuk M14–M15 pengayaan) sudah memiliki pelajaran utuh dan bisa dimainkan. Totalnya **19 pelajaran dan 206 aktivitas**: M0–M5 berisi 9 pelajaran (96 aktivitas), sedangkan M6–M15 masing-masing berisi satu pelajaran utuh (110 aktivitas). Setiap modul sudah tercakup, tetapi M6–M15 saat ini baru satu pelajaran per modul sehingga topik blueprint yang lebih luas masih bisa ditambah pelajaran lanjutan.

## Cakupan yang sudah jadi

| Bagian | Status |
| --- | --- |
| 16 modul kurikulum (M0–M15, 4 tahap inti + pengayaan) | Terdaftar, dengan prasyarat dan rekomendasi urutan |
| Pelajaran utuh M0–M5 (9 pelajaran, 96 aktivitas) | Konten lengkap: cerita, tujuan, konsep, contoh terpecahkan, glosarium, lab, mastery, refleksi, review |
| Pelajaran utuh M6–M15 (10 pelajaran, 110 aktivitas) | Satu pelajaran utuh per modul: cerita, konsep, contoh terpecahkan, glosarium, lab kode Rust, mastery, refleksi, review |
| Lab Ownership interaktif (M5) | Ada |
| Runner Rust asli (kompilasi, tes tersembunyi, program utuh + stdin) | Ada; backend `local` (pengembangan) dan `docker` (terisolasi) |
| Penilaian server, XP idempoten, mastery 0–4, lencana, peringkat | Ada |
| Review berjarak +1/+3/+7/+14/+30 hari | Ada |
| Mentor AI opsional (mode statis bila tidak dikonfigurasi) | Ada |
| Ekspor data JSON & hapus akun | Ada |

Pelajaran yang tersedia:

- **M0** — `m0-dunia-digital`: Di Balik Layar: Apa Itu Komputer?
- **M1** — `m1-logika-sebelum-sintaks`: Logika Sebelum Sintaks
- **M2** — `m2-kontak-pertama-rust`: Kontak Pertama dengan Rust
- **M3** — `m3-nilai-dan-tipe`: Nilai dan Tipe
- **M3** — `m3-ekspresi-dan-operator`: Ekspresi dan Operator
- **M4** — `m4-percabangan-dan-perulangan`: Percabangan dan Perulangan
- **M4** — `m4-fungsi-dan-tebak-angka`: Fungsi dan Proyek Tebak Angka
- **M5** — `m5-hukum-ownership`: Hukum Ownership
- **M5** — `m5-pinjam-dan-slice`: Pinjam dan Slice
- **M6** — `m6-struct-enum`: Membentuk Data: Struct, Enum, dan Match
- **M7** — `m7-koleksi-vec-hashmap`: Ruang Penyimpanan: Vec, String, dan HashMap
- **M8** — `m8-option-result`: Penjaga Kegagalan: Option, Result, dan ?
- **M9** — `m9-modul-dan-crate`: Menyusun Kerajaan: Module, Crate, dan Dependency
- **M10** — `m10-generics-trait-lifetime`: Sihir Universal: Generics, Trait, dan Lifetime
- **M11** — `m11-closure-iterator`: Aliran Sihir: Closure dan Iterator
- **M12** — `m12-engineering-praktik`: Standar Penjaga: Debugging, Testing, dan Git
- **M13** — `m13-cli-capstone`: Ekspedisi Guild: Membangun Aplikasi CLI Nyata
- **M14** — `m14-smart-pointer-concurrency`: Alam Paralel: Smart Pointer dan Concurrency (pengayaan)
- **M15** — `m15-async-future`: Batas Async: Future, await, dan Runtime (pengayaan)

## Teknologi

- Next.js 16.5.3 (App Router) + React 19.3.1 + TypeScript
- Tailwind CSS v4
- PostgreSQL via PGlite (berkas lokal `.data/rustbound`) + Drizzle ORM
- Autentikasi sendiri: scrypt + cookie sesi HttpOnly `rb_session`
- Runner Rust: `rustc` Edition 2024, proses terpisah dengan batas waktu, batas output, dan kill-tree
- CodeMirror 6 untuk editor Rust (mode fallback textarea tersedia)
- Vitest untuk pengujian unit/integrasi, `tsx` untuk lint konten dan uji asap

## Prasyarat

- Node.js 20.19+ (atau 22.13+/24+; proyek ini dikembangkan di Node 23.10)
- Rust toolchain dengan `rustc` yang mendukung Edition 2024. Blueprint mem-pin **Rust 1.101.0**:
  ```bash
  rustup toolchain install 1.101.0 --profile minimal
  ```
  Runner memakai `rustc` dari `PATH` (atau variabel `RUSTC`). Mesin pengembangan proyek ini saat ini memakai host `rustc 1.96.0`; semua pelajaran dan tes diuji dengan versi itu.
- Docker (opsional, **wajib untuk produksi/publik**)

## Menjalankan secara lokal

```bash
npm install
cp .env.example .env.local   # opsional; semua variabel punya default
npm run dev
```

Buka <http://localhost:3000>, daftar akun, lalu mulai dari dashboard atau `/kurikulum`.

Database PGlite dibuat otomatis di `.data/rustbound` saat pertama kali dipakai. Untuk database memori (mis. eksperimen):

```powershell
$env:PGLITE_DATA_DIR = "memory://"
npm run dev
```

## Variabel lingkungan

Lihat `.env.example`. Ringkasnya:

| Variabel | Default | Keterangan |
| --- | --- | --- |
| `PGLITE_DATA_DIR` | `.data/rustbound` | Lokasi data PGlite; `memory://` untuk in-memory |
| `RUNNER_BACKEND` | `local` | `local` hanya untuk pengembangan; `docker` untuk isolasi |
| `RUNNER_DOCKER_IMAGE` | `rustbound-runner:1.101.0` | Image runner Docker |
| `RUSTC` | `rustc` | Path compiler untuk backend `local` |
| `AI_PROVIDER_BASE_URL` | `https://api.openai.com/v1` | Endpoint kompatibel OpenAI |
| `AI_PROVIDER_API_KEY` | — | Tanpa ini Mentor berjalan dalam mode statis |
| `AI_MODEL` | — | Nama model untuk Mentor AI |

## Runner Rust: local vs Docker

### Mode `local` (default, khusus pengembangan)

- Menulis kode pelajar ke folder sementara, menjalankan `rustc` dan biner hasilnya sebagai proses anak terpisah dengan timeout (kompilasi 25 dtk, tes 5 dtk, run 2,5 dtk per kasus), batas output, dan kill-tree.
- **Tidak** memberi isolasi keamanan sejati: kode pengguna berjalan dengan hak pengguna server. Kode pelajar dapat membaca/menulis berkas yang bisa diakses akun server.
- Jangan dipakai untuk pengguna publik.

### Mode `docker` (wajib untuk publik)

```bash
docker build -t rustbound-runner:1.101.0 -f runner/Dockerfile runner
```

Lalu jalankan aplikasi dengan `RUNNER_BACKEND=docker`. Setiap kompilasi/eksekusi berjalan di kontainer baru dengan `--network none`, memori 128m, 1 CPU, `--pids-limit 64`, root filesystem `--read-only`, tmpfs 16m, `--cap-drop ALL`, `--no-new-privileges`, dan pengguna non-root (uid 10001). Kode pengguna di-mount dari folder sementara dan dihapus setelah selesai.

> **Catatan pengujian:** Docker tidak terpasang di mesin pengembangan proyek ini, sehingga backend Docker dan `runner/Dockerfile` **belum diuji secara langsung**. Backend `local` sudah diuji dengan `rustc` 1.96.0. Verifikasi mode Docker di mesin Anda sebelum publikasi.

## Cara penilaian bekerja

- **Server-authoritative.** Kunci jawaban, umpan balik per opsi, penjelasan, tes tersembunyi, solusi contoh, dan contoh jawaban tidak pernah dikirim ke browser sampai pelajar lulus atau sengaja membuka solusi. Sanitasi ada di `src/content/public.ts` dan diuji di `tests/public.test.ts`.
- **XP hanya untuk bukti.** Membaca atau menggulir tidak memberi XP.
  - Aktivitas non-pra-cek yang lulus pertama kali memberi XP sesuai konten (default 10/15/20/30).
  - Pra-cek tidak memberi XP dan tidak menaikkan mastery.
  - Percobaan gagal selalu disimpan di `activity_attempts`, tanpa XP.
  - Mengulang aktivitas yang sudah selesai tidak memberi XP tambahan (idempoten lewat kunci unik di `xp_transactions`).
  - Membuka solusi contoh **sebelum** menyelesaikan aktivitas non-pra-cek menghanguskan XP aktivitas itu (`solution_revealed`).
  - Refleksi memberi +12 XP sekali per pelajaran, hanya jika pelajaran tuntas.
  - Review benar memberi +6 XP per langkah jadwal; jawaban salah tidak memberi XP dan mengembalikan jadwal ke +1 hari.
- **Mastery 0–4.** Aktivitas investigasi/ubah menaikkan tujuan ke level 1; membuat/mandiri ke level 2; mastery check lulus ke level 3; refleksi setelah semua mastery lulus menaikkan ke level 4.
- **Pelajaran tuntas** bila semua mastery check lulus dan refleksi ditulis. Saat itu jadwal review pertama (+1 hari) dipastikan ada.
- **Review berjarak** mengikuti langkah 0–4 dengan interval 1 → 3 → 7 → 14 → 30 hari.
- **Lencana:** `langkah-pertama`, `mastery-pertama`, `refleksi-pertama`, `penjaga-ownership`, `penjelas`, `review-pertama`. **Peringkat** berdasarkan total XP: 0 / 100 / 300 / 600 / 1000 / 1600.
- **Mentor AI** tidak pernah menilai jawaban; penilaian selalu di server. Tanpa konfigurasi penyedia AI, `/api/mentor` memberi tangga petunjuk statis dan memberi tahu pelajar bahwa mode statis aktif.

## Skrip

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan |
| `npm run build` / `npm run start` | Build dan jalankan produksi |
| `npm run typecheck` | Pemeriksaan tipe TypeScript |
| `npm run lint` | ESLint |
| `npm run content:lint` | Validasi skema konten, prasyarat, ID, dan aturan konten |
| `npm test` | Vitest: penjadwal review, sanitasi konten, parser diagnostik, penilaian/XP/mastery/review pada PGlite in-memory, serta integrasi runner `rustc` nyata (mode check bin/lib, tes tersembunyi, program utuh, timeout) |
| `npm run smoke -- http://localhost:3100` | Uji asap HTTP end-to-end terhadap server yang sedang berjalan (daftar, akses 16 modul dan 19 pelajaran, alur pelajaran M0, XP, review, runner, mentor, ekspor, hapus akun) |

Contoh uji asap yang aman (database memori, tanpa mengotori data asli):

```powershell
npm run build
$env:PGLITE_DATA_DIR = "memory://"; $env:PORT = "3100"; npm run start
# di terminal lain:
npm run smoke -- http://localhost:3100
```

Uji asap mendaftarkan pengguna baru, memastikan seluruh halaman modul dan pelajaran dapat diakses, menjalankan seluruh aktivitas M0, menguji kasus gagal, membuka solusi untuk menguji penghangusan XP, menjalankan kode Rust sungguhan (mode check bin/lib, tes tersembunyi, dan kasus `code-run`), memeriksa review, mentor, preferensi, ekspor, logout/login, dan penghapusan akun.

## Keamanan & privasi

- Kata sandi di-hash dengan scrypt + salt acak; token sesi disimpan sebagai hash SHA-256; cookie `rb_session` bersifat HttpOnly, SameSite=Lax.
- Semua API akademi memeriksa sesi; data pengguna lain tidak dapat diakses.
- `POST /api/runner` (periksa kompilasi) dibatasi untuk pengguna yang login dan sumber ≤ 20.000 karakter.
- Kode Rust pelajar tidak pernah dijalankan di proses Next.js; selalu di proses anak terpisah (atau kontainer pada mode Docker).
- Ekspor data (`/api/export`) mengembalikan JSON milik pengguna sendiri; penghapusan akun (`DELETE /api/account`) menghapus data terkait.
- Tidak ada pelacak pihak ketiga atau analitik.

## Struktur proyek

```
src/
  app/                    Halaman App Router & route API
    (academy)/            dashboard, kurikulum, modul, pelajaran, review, skill-map, profil
    api/                  auth, activities, runner, mentor, lessons, prefs, export, account
  components/
    lesson/               LessonWorkspace, ActivityCard, CodeLab, CodeEditor, OwnershipLabSim, MentorPanel, dll.
    AcademyShell.tsx, PanelArt.tsx, ReviewSession.tsx, ProfileSettings.tsx, DangerZone.tsx, AuthForm.tsx
  content/
    data/                 modul, 19 pelajaran, lab ownership
    schema.ts             skema zod konten
    public.ts             sanitasi konten untuk browser
    index.ts              indeks pelajaran/aktivitas (server)
  lib/
    db/                   skema Drizzle + inisialisasi PGlite
    runner/               eksekusi rustc, parser diagnostik
    grading.ts            penilaian, XP, mastery, review, refleksi, solusi
    progress.ts           interval review, peringkat, lencana, streak
    queries.ts            kueri baca untuk halaman
    auth.ts, password.ts, ai.ts
runner/Dockerfile         image runner terisolasi
scripts/                  content-lint.ts, smoke.ts
tests/                    vitest
```

## Keterbatasan yang diketahui

- M6–M15 masing-masing saat ini berisi satu pelajaran utuh; topik blueprint yang lebih luas dapat ditambah pelajaran lanjutan tanpa mengubah mesin aplikasi.
- Lab M15 memakai future siap dan executor `block_on` mainan karena sandbox tidak memasang runtime async eksternal (misalnya Tokio); konsep runtime, timeout, dan cancellation dijelaskan secara konseptual dengan contoh pola kode nyata.
- Docker belum diuji di mesin pengembangan ini (tidak terpasang).
- Pin `1.101.0` pada `runner/Dockerfile` dan nama image mengikuti blueprint; pastikan tag image tersedia di registry Anda. Host pengembangan memakai `rustc 1.96.0` dan seluruh konten lulus di versi tersebut.
- Runner `local` tidak boleh dipakai untuk publik.
- Panel cerita dibuat dengan CSS/gradien + ikon (bukan ilustrasi manhwa yang digambar khusus), dengan teks alternatif dan transkrip panel opsional.
- Database PGlite berjalan dalam satu proses; arsitektur ini dirancang untuk penggunaan lokal/single-node. Untuk skala multi-node, ganti lapisan `src/lib/db` ke PostgreSQL penuh dan pindahkan runner ke layanan terpisah.
