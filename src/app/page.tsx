import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Flame,
  MapPinned,
  MessageCircle,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Target,
  Terminal,
} from "lucide-react";
import { PanelArt } from "@/components/PanelArt";
import { MODULES, STAGE_META, type ModuleInfo } from "@/content/data/modules";
import { LESSONS } from "@/content/index";
import { getSessionUser } from "@/lib/auth";

const STAGE_ORDER: ModuleInfo["stage"][] = ["I", "II", "III", "IV", "ADV"];

const FEATURES = [
  {
    icon: Terminal,
    title: "Compiler Rust sungguhan",
    body: "Kode dijalankan di runner terisolasi dengan batas waktu dan output. Error compiler tampil apa adanya supaya kamu terbiasa membacanya—bukan sekadar kuis pilihan ganda.",
    accent: "text-aqua-300",
  },
  {
    icon: Target,
    title: "Mastery berbasis bukti",
    body: "Empat tingkat penguasaan: mengenali, menerapkan dengan panduan, menguasai mandiri, lalu menguasai plus refleksi. XP hanya diberikan untuk bukti, bukan untuk menggulir halaman.",
    accent: "text-gold-300",
  },
  {
    icon: Repeat2,
    title: "Review berjadwal",
    body: "Setelah mastery check lulus, konsep dijadwalkan muncul kembali pada hari +1, +3, +7, +14, lalu +30. Jawaban salah mengembalikan jadwal ke awal.",
    accent: "text-aqua-300",
  },
  {
    icon: MapPinned,
    title: "Peta skill yang jujur",
    body: "Lihat level tiap tujuan pembelajaran beserta jumlah buktinya. Tidak ada label gaya belajar—hanya pilihan multimodal: baca, lihat panel, jalankan kode, dan jelaskan.",
    accent: "text-gold-300",
  },
];

const STEPS = [
  {
    n: "01",
    title: "Masuki cerita",
    body: "Setiap pelajaran dibuka dengan panel manhwa dan dialog Mentor Sera yang memetakan analogi ke konsep teknis secara literal.",
  },
  {
    n: "02",
    title: "Baca konsep di ruang baca",
    body: "Materi disajikan di area baca hangat dengan contoh kode, istilah penting, dan contoh terpecahkan langkah demi langkah.",
  },
  {
    n: "03",
    title: "Bekerja di lab kode",
    body: "Predict, susun blok, perbaiki kode, lalu tantangan mandiri. Tes tersembunyi dinilai di server; solusi yang dibuka lebih awal menghanguskan XP.",
  },
  {
    n: "04",
    title: "Buktikan lewat mastery & refleksi",
    body: "Lulus mastery check, tulis refleksi singkat, lalu jadwalkan review. Pelajaran dinyatakan tuntas hanya jika keduanya selesai.",
  },
];

export default async function LandingPage() {
  const user = await getSessionUser();
  const m0 = LESSONS.find((l) => l.contentId === "m0-dunia-digital");
  const panel = m0?.story.panels[0];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-night-700/60 bg-night-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-aqua-400 to-aqua-700 text-night-950 shadow-lg shadow-aqua-500/20">
              <ShieldCheck aria-hidden className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-base font-bold tracking-wide text-fog-100">Rustbound Academy</span>
              <span className="block text-[0.68rem] uppercase tracking-[0.18em] text-aqua-300">Chronicles of the Borrow Checker</span>
            </span>
          </Link>
          <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
            <a href="#kurikulum" className="btn btn-ghost btn-sm hidden sm:inline-flex">
              Kurikulum
            </a>
            <a href="#cara-belajar" className="btn btn-ghost btn-sm hidden md:inline-flex">
              Cara belajar
            </a>
            {user ? (
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                Buka Akademi
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link href="/masuk" className="btn btn-ghost btn-sm">
                  Masuk
                </Link>
                <Link href="/daftar" className="btn btn-primary btn-sm">
                  Mulai gratis
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24 lg:pt-20">
            <div className="animate-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-3 py-1 text-xs font-semibold tracking-wide text-gold-200">
                <Sparkles aria-hidden className="h-3.5 w-3.5" />
                Bahasa Indonesia · Rust 2024 Edition · Untuk pemula dari nol
              </p>
              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] text-fog-100 sm:text-5xl lg:text-6xl">
                Kuasai <span className="bg-gradient-to-r from-aqua-300 via-aqua-200 to-gold-300 bg-clip-text text-transparent">Rust</span> lewat cerita, kode nyata, dan bukti.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-fog-300 sm:text-lg">
                Rustbound Academy adalah akademi interaktif bergaya manhwa. Ikuti Kael dan Mentor Sera dari nol: mengenal komputer, berpikir algoritmik, menulis Rust pertamamu, sampai memahami hukum ownership yang terkenal itu—tanpa perlu latar belakang IT.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href={user ? "/dashboard" : "/daftar"} className="btn btn-primary text-base">
                  {user ? "Lanjut belajar" : "Mulai petualangan"}
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
                <a href="#kurikulum" className="btn btn-outline text-base">
                  Lihat peta kurikulum
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-fog-400">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-400" /> {LESSONS.length} pelajaran lengkap siap dimainkan
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-400" /> Tanpa kartu kredit
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-400" /> Progres tersimpan di akunmu
                </li>
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-md animate-rise lg:max-w-none">
              <div className="animate-float">
                <PanelArt
                  visual="guardian"
                  size="lg"
                  alt={panel?.alt ?? "Penjaga Kontrak memegang buku mantra bercahaya di aula akademi."}
                  title={panel?.title ?? "Kontrak Artefak"}
                  caption="“Setiap artefak punya satu pemilik. Ketika pemiliknya meninggalkan ruangan, artefak itu dihampakan.”"
                  className="shadow-2xl shadow-black/50"
                />
              </div>
              <div className="card absolute -bottom-6 -left-2 hidden max-w-[15rem] gap-2 p-3.5 sm:flex lg:-left-8">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aqua-500/20 text-aqua-300">
                    <Code2 aria-hidden className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-fog-100">Kode benar-benar dikompilasi</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-fog-400">rustc 2024 · tes tersembunyi dinilai server</p>
                  </div>
                </div>
              </div>
              <div className="card absolute -right-2 -top-5 hidden items-center gap-2 px-3.5 py-2.5 sm:flex lg:-right-5">
                <Award aria-hidden className="h-4 w-4 text-gold-300" />
                <span className="text-xs font-semibold text-gold-200">Mastery L1 → L4</span>
              </div>
            </div>
          </div>
        </section>

        {/* STAT STRIP */}
        <section aria-label="Ringkasan akademi" className="border-y border-night-700/60 bg-night-900/60">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
            {[
              { icon: BookOpen, value: `${LESSONS.length} pelajaran`, label: "M0–M15 lengkap: cerita, konsep, lab, mastery, review" },
              { icon: Compass, value: "16 modul", label: "Peta kurikulum penuh dari nol hingga proyek CLI nyata" },
              { icon: Terminal, value: "Runner Rust asli", label: "Kompilasi, tes tersembunyi, dan eksekusi program" },
              { icon: MessageCircle, value: "AI Mentor opsional", label: "Aktif dengan API key-mu; tanpa itu memakai petunjuk statis" },
            ].map((s) => (
              <div key={s.value} className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-aqua-400/30 bg-aqua-400/10 text-aqua-300">
                  <s.icon aria-hidden className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-fog-100">{s.value}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-fog-400">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FEATURES */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Mengapa akademi ini berbeda</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-fog-100 sm:text-4xl">
              Belajar dengan bukti, bukan sekadar klik.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-fog-300">
              Tidak ada XP untuk menggulir, tidak ada label “tipe belajar”, dan AI tidak pernah menjadi satu-satunya penilai. Penguasaanmu dibuktikan lewat tes, kode yang berjalan, dan refleksi yang kamu tulis sendiri.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <article key={f.title} className="card card-hover p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-night-600 bg-night-900">
                  <f.icon aria-hidden className={`h-5 w-5 ${f.accent}`} />
                </span>
                <h3 className="mt-4 font-display text-xl font-bold text-fog-100">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fog-300">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* CARA BELAJAR */}
        <section id="cara-belajar" className="scroll-mt-20 border-y border-night-700/60 bg-night-900/50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Alur satu pelajaran</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Empat babak, satu bukti penguasaan.</h2>
            </div>
            <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step) => (
                <li key={step.n} className="card relative overflow-hidden p-6">
                  <span aria-hidden className="pointer-events-none absolute -right-2 -top-4 font-display text-7xl font-bold text-aqua-400/10">
                    {step.n}
                  </span>
                  <p className="font-mono text-xs font-bold text-aqua-300">BABAK {step.n}</p>
                  <h3 className="mt-2 font-display text-xl font-bold text-fog-100">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog-300">{step.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-aqua-500/25 bg-aqua-500/5 px-5 py-4 text-sm text-fog-300">
              <ShieldCheck aria-hidden className="h-5 w-5 shrink-0 text-aqua-300" />
              <p>
                <strong className="text-fog-100">Kode tidak aman tidak dijalankan di proses aplikasi.</strong> Untuk publikasi, jalankan dengan backend runner Docker (tanpa jaringan, memori dan CPU dibatasi). Mode pengembangan lokal memakai <code className="code-inline-dark">rustc</code> di mesinmu.
              </p>
            </div>
          </div>
        </section>

        {/* KURIKULUM */}
        <section id="kurikulum" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 lg:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Peta petualangan</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Dari “apa itu komputer?” sampai membangun CLI Rust.</h2>
              <p className="mt-4 text-base leading-relaxed text-fog-300">
                Seluruh peta berisi 16 modul dalam empat tahap plus pengayaan. <strong className="text-fog-100">Semua modul M0–M15 sudah memiliki pelajaran lengkap</strong> yang bisa dimainkan, dari dasar komputer sampai async dan proyek CLI nyata.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <span className="chip chip-teal">
                <CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Tersedia: M0–M15
              </span>
              <span className="chip">
                {LESSONS.length} pelajaran · {LESSONS.reduce((sum, l) => sum + l.activities.length + l.reviews.length, 0)} aktivitas
              </span>
            </div>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {STAGE_ORDER.map((stage) => {
              const meta = STAGE_META[stage];
              const mods = MODULES.filter((m) => m.stage === stage);
              return (
                <article key={stage} className="card p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300">
                        {stage === "ADV" ? "Pengayaan" : `Tahap ${stage}`}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold text-fog-100">{meta.name.split("·")[1]?.trim() ?? meta.name}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-fog-400">{meta.description}</p>
                    </div>
                    <span className="chip chip-gold shrink-0">{mods.length} modul</span>
                  </div>
                  <ul className="mt-5 space-y-2.5">
                    {mods.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-aqua-500/30 bg-aqua-500/5 px-3.5 py-3"
                      >
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-fog-100">
                            <span className="font-mono text-xs text-aqua-300">{m.id}</span>
                            {m.title}
                            {m.badge ? <span className="chip chip-gold">{m.badge}</span> : null}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fog-400">{m.tagline}</p>
                        </div>
                        <span className="mt-0.5 shrink-0 text-aqua-300">
                          <CheckCircle2 aria-label="Tersedia" className="h-4 w-4" />
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl border border-aqua-500/30 bg-gradient-to-br from-night-800 via-night-850 to-aqua-900/40 p-8 sm:p-12">
            <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-aqua-500/20 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-gold-500/10 blur-3xl" />
            <div className="relative max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
                <Flame aria-hidden className="h-4 w-4" /> Gerbang akademi terbuka
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-fog-100 sm:text-4xl">
                Siap menulis mantra Rust pertamamu?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-fog-300">
                Mulai dari M0: kenali dunia digital dan terminal. Tidak ada pertanyaan bodoh di sini—compiler pun sabar menunggu.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={user ? "/dashboard" : "/daftar"} className="btn btn-gold text-base">
                  {user ? "Kembali ke dashboard" : "Buat akun gratis"}
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
                {!user ? (
                  <Link href="/masuk" className="btn btn-outline text-base">
                    Sudah punya akun? Masuk
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-night-700/60 bg-night-950/70">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-8 text-sm text-fog-400 sm:flex-row sm:items-center sm:px-6">
          <p className="flex items-center gap-2">
            <ShieldCheck aria-hidden className="h-4 w-4 text-aqua-400" />
            Rustbound Academy · Chronicles of the Borrow Checker
          </p>
          <p>Dibangun dengan Next.js, Rust, dan pendekatan mastery learning.</p>
        </div>
      </footer>
    </div>
  );
}
