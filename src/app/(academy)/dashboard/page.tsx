import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Lock,
  MapPinned,
  Play,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import { OBJECTIVES } from "@/content/index";
import { getSessionUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries";
import { MASTERY_META } from "@/lib/progress";

export const metadata: Metadata = { title: "Dashboard" };

const BADGE_ICONS: Record<string, typeof Sparkles> = {
  sparkles: Sparkles,
  book: BookOpen,
  shield: ShieldCheck,
  target: Target,
  repeat: Repeat2,
  pen: Sparkles,
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const data = await getDashboardData(user.id);
  const { rank } = data;
  const focusLesson = data.resumeLesson;
  const today = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const nextRankXp = rank.next ? rank.next.minXp - data.totalXp : 0;

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-aqua-300">{today}</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-fog-100 sm:text-4xl">
            Selamat datang kembali, {user.displayName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
            {data.lessonsCompleted === 0
              ? "Petualanganmu baru dimulai. Mulailah dari M0—tidak perlu pengalaman sebelumnya."
              : `Kamu sudah menuntaskan ${data.lessonsCompleted} dari ${data.lessonsAvailable} pelajaran. Lanjutkan momentummu hari ini.`}
          </p>
        </div>
        <Link href="/kurikulum" className="btn btn-outline btn-sm self-start sm:self-auto">
          <BookOpen aria-hidden className="h-4 w-4" />
          Lihat semua modul
        </Link>
      </header>

      {data.dueReviews > 0 ? (
        <section
          aria-label="Pengingat review"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-gold-400/40 bg-gradient-to-r from-gold-500/15 via-night-850 to-night-850 p-5 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-200">
              <Repeat2 aria-hidden className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-gold-100">
                {data.dueReviews} review jatuh tempo menunggumu
              </h2>
              <p className="mt-0.5 text-sm text-fog-300">
                Mengulang di waktu yang tepat membuat ingatan bertahan lebih lama. Setiap review benar memberi XP.
              </p>
            </div>
          </div>
          <Link href="/review" className="btn btn-gold btn-sm shrink-0">
            Mulai review
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="card relative overflow-hidden p-6" aria-labelledby="lanjut-belajar-heading">
          <div aria-hidden className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full bg-aqua-500/15 blur-3xl" />
          {focusLesson ? (
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-aqua-300">Langkah berikutnya</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="chip chip-teal font-mono">{focusLesson.moduleId}</span>
                <span className="chip">{focusLesson.estimatedMinutes} menit</span>
                <span className="chip chip-gold">+XP berbasis bukti</span>
              </div>
              <h2 id="lanjut-belajar-heading" className="mt-4 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                {focusLesson.title}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-fog-300">{focusLesson.subtitle}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/pelajaran/${focusLesson.contentId}`} className="btn btn-primary">
                  <Play aria-hidden className="h-4 w-4" />
                  {data.lessonRows.find((r) => r.lesson.contentId === focusLesson.contentId)?.status === "in_progress"
                    ? "Lanjutkan pelajaran"
                    : "Mulai pelajaran"}
                </Link>
                <Link href={`/modul/${focusLesson.moduleId}`} className="btn btn-outline">
                  Lihat modul {focusLesson.moduleId}
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Semua pelajaran selesai</p>
              <h2 className="mt-3 font-display text-2xl font-bold text-fog-100">Kamu menuntaskan seluruh pelajaran yang tersedia!</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-fog-300">
                Pertahankan dengan review berjadwal dan jelajahi peta skill-mu. Kamu bisa mengulang modul mana pun untuk memperkuat konsep atau mencoba tantangan lagi.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/review" className="btn btn-gold">
                  <Repeat2 aria-hidden className="h-4 w-4" /> Buka review
                </Link>
                <Link href="/skill-map" className="btn btn-outline">
                  <MapPinned aria-hidden className="h-4 w-4" /> Peta skill
                </Link>
              </div>
            </div>
          )}

          <dl className="relative mt-8 grid gap-3 border-t border-night-700/70 pt-5 sm:grid-cols-3">
            <div className="rounded-xl bg-night-950/50 px-4 py-3">
              <dt className="text-xs text-fog-400">Pelajaran selesai</dt>
              <dd className="mt-0.5 font-display text-2xl font-bold text-fog-100">
                {data.lessonsCompleted}
                <span className="text-base font-normal text-fog-400"> / {data.lessonsAvailable}</span>
              </dd>
            </div>
            <div className="rounded-xl bg-night-950/50 px-4 py-3">
              <dt className="text-xs text-fog-400">Tujuan dikuasai (L3+)</dt>
              <dd className="mt-0.5 font-display text-2xl font-bold text-fog-100">
                {data.masteryLevel3Plus}
                <span className="text-base font-normal text-fog-400"> / {OBJECTIVES.length}</span>
              </dd>
            </div>
            <div className="rounded-xl bg-night-950/50 px-4 py-3">
              <dt className="text-xs text-fog-400">Hari belajar aktif</dt>
              <dd className="mt-0.5 font-display text-2xl font-bold text-fog-100">{data.activeDays}</dd>
            </div>
          </dl>
        </section>

        <div className="grid gap-5">
          <section className="card p-6" aria-labelledby="rank-heading">
            <div className="flex items-center justify-between gap-2">
              <h2 id="rank-heading" className="flex items-center gap-2 text-sm font-semibold text-fog-300">
                <Trophy aria-hidden className="h-4 w-4 text-gold-300" /> Peringkat Akademi
              </h2>
              <span className="chip chip-gold">
                <Star aria-hidden className="h-3.5 w-3.5" /> {data.totalXp.toLocaleString("id-ID")} XP
              </span>
            </div>
            <p className="mt-3 font-display text-2xl font-bold text-gold-200">{rank.current.name}</p>
            <p className="mt-1 text-sm text-fog-400">{rank.current.description}</p>
            <div className="mt-4">
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-night-700"
                role="progressbar"
                aria-label="Kemajuan menuju peringkat berikutnya"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(rank.progress * 100)}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-gold-400"
                  style={{ width: `${Math.round(rank.progress * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-fog-400">
                {rank.next ? `${nextRankXp} XP lagi menuju ${rank.next.name}` : "Peringkat tertinggi saat ini tercapai."}
              </p>
            </div>
          </section>

          <div className="grid grid-cols-2 gap-4">
            <section className="card p-4" aria-label="Streak belajar">
              <Flame aria-hidden className="h-5 w-5 text-ember-400" />
              <p className="mt-2 font-display text-2xl font-bold text-fog-100">{data.streak} hari</p>
              <p className="mt-0.5 text-xs text-fog-400">Streak belajar beruntun</p>
            </section>
            <section className="card p-4" aria-label="Review jatuh tempo">
              <Clock aria-hidden className="h-5 w-5 text-aqua-300" />
              <p className="mt-2 font-display text-2xl font-bold text-fog-100">{data.dueReviews}</p>
              <p className="mt-0.5 text-xs text-fog-400">Review jatuh tempo</p>
            </section>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="perjalanan-heading" className="card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="perjalanan-heading" className="font-display text-xl font-bold text-fog-100">
              Perjalananmu
            </h2>
            <span className="text-xs text-fog-400">M0–M15 tersedia</span>
          </div>
          <ol className="mt-4 space-y-2">
            {data.lessonRows.map((row) => {
              const done = row.status === "completed";
              const active = row.status === "in_progress";
              return (
                <li key={row.lesson.contentId}>
                  <Link
                    href={`/pelajaran/${row.lesson.contentId}`}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 transition ${
                      done
                        ? "border-aqua-500/25 bg-aqua-500/5 hover:border-aqua-400/50"
                        : active
                          ? "border-gold-400/40 bg-gold-400/5 hover:border-gold-300/70"
                          : "border-night-700 bg-night-950/40 hover:border-night-500"
                    }`}
                  >
                    <span className="shrink-0">
                      {done ? (
                        <CheckCircle2 aria-hidden className="h-5 w-5 text-aqua-300" />
                      ) : active ? (
                        <Play aria-hidden className="h-5 w-5 text-gold-300" />
                      ) : (
                        <Circle aria-hidden className="h-5 w-5 text-fog-400" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-fog-100">
                        <span className="font-mono text-xs text-aqua-300">{row.lesson.moduleId}</span>
                        {row.lesson.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-fog-400">
                        {row.module.title} · {row.lesson.estimatedMinutes} menit
                      </span>
                    </span>
                    <span className="hidden shrink-0 text-xs font-semibold text-fog-300 sm:block">
                      {done ? "Selesai" : active ? "Lanjutkan" : "Mulai"}
                    </span>
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-fog-400" />
                  </Link>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-night-600 px-3.5 py-3 text-xs leading-relaxed text-fog-400">
            <Sparkles aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Semua modul M0–M15 sudah tersedia. Modul M14–M15 adalah pengayaan lanjutan setelah fondasi M0–M13 selesai; pelajarannya bisa dibuka kapan saja.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="lencana-heading" className="card p-6">
            <h2 id="lencana-heading" className="font-display text-xl font-bold text-fog-100">
              Lencana
            </h2>
            <p className="mt-1 text-xs text-fog-400">Diberikan otomatis saat bukti belajar tercatat di server.</p>
            <ul className="mt-4 space-y-2.5">
              {data.badges.map((badge) => {
                const Icon = BADGE_ICONS[badge.icon] ?? Sparkles;
                const earned = Boolean(badge.earnedAt);
                return (
                  <li
                    key={badge.id}
                    className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 ${
                      earned ? "border-gold-400/40 bg-gold-400/5" : "border-night-700 bg-night-950/40"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                        earned ? "bg-gold-400/20 text-gold-200" : "bg-night-800 text-fog-400"
                      }`}
                    >
                      <Icon aria-hidden className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${earned ? "text-gold-100" : "text-fog-300"}`}>{badge.name}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-fog-400">{badge.description}</p>
                    </div>
                    {earned ? <span className="sr-only">Sudah dimiliki</span> : <Lock aria-hidden className="ml-auto mt-1 h-3.5 w-3.5 shrink-0 text-fog-500" />}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-fog-100">
              <MapPinned aria-hidden className="h-5 w-5 text-aqua-300" /> Peta Skill
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fog-300">
              Level 1–4 menunjukkan bukti yang sudah kamu kumpulkan untuk setiap tujuan pembelajaran, bukan sekadar materi yang dibaca.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[1, 2, 3, 4].map((level) => (
                <span key={level} className="chip" title={MASTERY_META[level].description}>
                  L{level} · {MASTERY_META[level].label}
                </span>
              ))}
            </div>
            <Link href="/skill-map" className="btn btn-outline btn-sm mt-4">
              Buka peta skill <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
