import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock, Lock, Play, Target } from "lucide-react";
import { PanelArt } from "@/components/PanelArt";
import { getSessionUser } from "@/lib/auth";
import { getModulePageData } from "@/lib/queries";
import { MASTERY_META } from "@/lib/progress";

export async function generateMetadata({ params }: { params: Promise<{ moduleId: string }> }): Promise<Metadata> {
  const { moduleId } = await params;
  return { title: `Modul ${moduleId.toUpperCase()}` };
}

export default async function ModulePage({ params }: { params: Promise<{ moduleId: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const { moduleId } = await params;
  const data = await getModulePageData(user.id, moduleId.toUpperCase());
  if (!data) notFound();
  const { module, lessons, summary, nextModule, prevModule } = data;
  const hasLessons = lessons.length > 0;
  const firstIncomplete = lessons.find((l) => l.status !== "completed") ?? lessons[0];
  const objectives = lessons.flatMap((l) => l.lesson.objectives.map((o) => ({ ...o, lessonTitle: l.lesson.title })));

  return (
    <div className="space-y-8">
      <nav aria-label="Remah roti" className="flex flex-wrap items-center gap-2 text-sm text-fog-400">
        <Link href="/kurikulum" className="inline-flex items-center gap-1.5 rounded-md hover:text-aqua-200">
          <ArrowLeft aria-hidden className="h-4 w-4" /> Kurikulum
        </Link>
        <span aria-hidden>/</span>
        <span className="text-fog-200">
          {module.id} · {module.title}
        </span>
      </nav>

      <header className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip chip-teal font-mono">{module.id}</span>
            <span className="chip">
              {module.stage === "ADV" ? "Pengayaan" : `Tahap ${module.stage}`} · {module.stageName}
            </span>
            <span className="chip">
              <Clock aria-hidden className="h-3.5 w-3.5" /> {module.workloadHours}
            </span>
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-gold-300">{module.arc}</p>
          <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-fog-100 sm:text-4xl">{module.title}</h1>
          <p className="mt-3 text-base text-fog-200">{module.tagline}</p>
          <p className="mt-4 text-sm leading-relaxed text-fog-300">{module.summary}</p>

          {hasLessons ? (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs text-fog-400">
                <span>
                  Kemajuan modul: {summary.completedLessons}/{summary.totalLessons} pelajaran selesai
                </span>
                <span className="font-mono">{summary.percent}%</span>
              </div>
              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-night-700"
                role="progressbar"
                aria-label="Kemajuan modul"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={summary.percent}
              >
                <div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-gold-400" style={{ width: `${summary.percent}%` }} />
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/pelajaran/${firstIncomplete.lesson.contentId}`} className="btn btn-primary">
                  <Play aria-hidden className="h-4 w-4" />
                  {firstIncomplete.status === "in_progress" ? "Lanjutkan pelajaran" : firstIncomplete.status === "completed" ? "Ulangi pelajaran" : "Mulai pelajaran pertama"}
                </Link>
                <Link href="/review" className="btn btn-outline">
                  Review jatuh tempo
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <PanelArt
          visual={module.icon}
          size="md"
          alt={`Ilustrasi modul ${module.id}: ${module.arc}. ${module.tagline}`}
          title={module.arc}
          caption={module.tagline}
          className="min-h-64"
        />
      </header>

      {hasLessons ? (
        <>
          <section aria-labelledby="daftar-pelajaran-heading" className="card p-6">
            <h2 id="daftar-pelajaran-heading" className="font-display text-xl font-bold text-fog-100">
              Daftar pelajaran
            </h2>
            <ol className="mt-4 space-y-3">
              {lessons.map(({ lesson, status, progress }) => (
                <li key={lesson.contentId}>
                  <Link
                    href={`/pelajaran/${lesson.contentId}`}
                    className="flex flex-col gap-3 rounded-2xl border border-night-700 bg-night-950/40 p-4 transition hover:border-aqua-400/50 hover:bg-night-800/50 sm:flex-row sm:items-start"
                  >
                    <span className="mt-0.5 shrink-0">
                      {status === "completed" ? (
                        <CheckCircle2 aria-hidden className="h-6 w-6 text-aqua-300" />
                      ) : status === "in_progress" ? (
                        <Play aria-hidden className="h-6 w-6 text-gold-300" />
                      ) : (
                        <Circle aria-hidden className="h-6 w-6 text-fog-400" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-lg font-bold text-fog-100">
                          {lesson.order}. {lesson.title}
                        </span>
                        <span
                          className={`chip ${
                            status === "completed" ? "chip-teal" : status === "in_progress" ? "chip-gold" : ""
                          }`}
                        >
                          {status === "completed" ? "Selesai" : status === "in_progress" ? "Sedang berjalan" : "Belum dimulai"}
                        </span>
                      </span>
                      <span className="mt-1 block text-sm text-fog-300">{lesson.subtitle}</span>
                      <span className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-fog-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock aria-hidden className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} menit
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Target aria-hidden className="h-3.5 w-3.5" /> {lesson.objectives.length} tujuan pembelajaran
                        </span>
                        <span>{lesson.activities.length} aktivitas · {lesson.reviews.length} kartu review</span>
                        {status === "completed" && progress?.completedAt ? (
                          <span className="text-aqua-300">
                            Tuntas {new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(progress.completedAt)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="btn btn-outline btn-sm shrink-0 self-start">
                      {status === "completed" ? "Buka lagi" : status === "in_progress" ? "Lanjutkan" : "Mulai"}
                      <ArrowRight aria-hidden className="h-4 w-4" />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="tujuan-modul-heading" className="card p-6">
            <h2 id="tujuan-modul-heading" className="font-display text-xl font-bold text-fog-100">
              Tujuan pembelajaran modul
            </h2>
            <p className="mt-1 text-sm text-fog-400">
              Setiap tujuan dinilai pada skala {Object.entries(MASTERY_META).map(([lvl, m]) => `${lvl}=${m.short}`).join(", ")}.
            </p>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {objectives.map((o) => (
                <li key={o.id} className="flex items-start gap-2.5 rounded-xl border border-night-700 bg-night-950/40 px-3.5 py-3">
                  <Target aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-aqua-300" />
                  <div>
                    <p className="text-sm text-fog-200">{o.text}</p>
                    <p className="mt-0.5 text-xs text-fog-400">{o.lessonTitle}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <section className="card flex flex-col items-start gap-3 p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-night-600 bg-night-900 text-fog-400">
            <Lock aria-hidden className="h-5 w-5" />
          </span>
          <h2 className="font-display text-xl font-bold text-fog-100">Modul ini belum memiliki pelajaran</h2>
          <p className="max-w-2xl text-sm leading-relaxed text-fog-300">
            Materi {module.id}—{module.title}—belum tersedia. Jelajahi modul lain di kurikulum; setiap pelajaran yang tersedia memuat cerita bergaya manhwa, konsep di ruang baca, lab kode Rust nyata, mastery check, dan review berjadwal.
          </p>
          <Link href="/kurikulum" className="btn btn-outline btn-sm mt-1">
            <ArrowLeft aria-hidden className="h-4 w-4" /> Kembali ke kurikulum
          </Link>
        </section>
      )}

      <nav aria-label="Navigasi antar modul" className="flex flex-col justify-between gap-3 border-t border-night-700/70 pt-5 sm:flex-row">
        {prevModule ? (
          <Link href={`/modul/${prevModule.id}`} className="btn btn-ghost btn-sm self-start">
            <ArrowLeft aria-hidden className="h-4 w-4" /> {prevModule.id} · {prevModule.title}
          </Link>
        ) : (
          <span />
        )}
        {nextModule ? (
          <Link href={`/modul/${nextModule.id}`} className="btn btn-ghost btn-sm self-start sm:self-end">
            {nextModule.id} · {nextModule.title} <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        ) : null}
      </nav>
    </div>
  );
}
