import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PanelArt } from "@/components/PanelArt";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-night-700/60 bg-night-950/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 rounded-lg">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-aqua-400 to-aqua-700 text-night-950">
              <ShieldCheck aria-hidden className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-base font-bold text-fog-100">Rustbound Academy</span>
              <span className="block text-[0.68rem] uppercase tracking-[0.18em] text-aqua-300">Chronicles of the Borrow Checker</span>
            </span>
          </Link>
          <Link href="/" className="btn btn-ghost btn-sm">
            Kembali ke beranda
          </Link>
        </div>
      </header>

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.9fr] lg:py-16">
        <section className="card mx-auto w-full max-w-lg p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Gerbang Akademi</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-fog-100">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-fog-300">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </section>

        <aside className="mx-auto hidden w-full max-w-md lg:block">
          <PanelArt
            visual="academy"
            size="lg"
            alt="Ilustrasi gerbang akademi megah dengan cahaya keemasan di antara menara batu."
            title="Akademi Rustbound"
            caption="“Compiler tidak pernah bosan menunggumu. Setiap error adalah petunjuk, bukan hukuman.” — Mentor Sera"
            className="shadow-2xl shadow-black/50"
          />
          <ul className="mt-5 space-y-2.5 text-sm text-fog-300">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" />
              19 pelajaran lengkap M0–M15: cerita, konsep, lab Rust, mastery, review.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" />
              Tes tersembunyi dinilai di server; buka solusi sebelum selesai = XP hangus.
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" />
              Datamu bisa diekspor dan dihapus kapan saja dari halaman profil.
            </li>
          </ul>
        </aside>
      </main>
    </div>
  );
}
