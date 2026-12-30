import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Circle, Clock, Lock, Play, Sparkles } from "lucide-react";
import { VISUAL_META } from "@/components/PanelArt";
import { getSessionUser } from "@/lib/auth";
import { getCurriculumOverview } from "@/lib/queries";

export const metadata: Metadata = { title: "Kurikulum" };

export default async function KurikulumPage() {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const overview = await getCurriculumOverview(user.id);
  const available = overview.modules.reduce((sum, m) => sum + m.summary.totalLessons, 0);
  const completed = overview.modules.reduce((sum, m) => sum + m.summary.completedLessons, 0);
  const percent = available === 0 ? 0 : Math.round((completed / available) * 100);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Peta Kurikulum</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Dari nol hingga arsitek Rust</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
            16 modul dalam empat tahap inti dan satu tahap pengayaan, seluruhnya sudah memiliki pelajaran lengkap. Tidak ada modul terkunci yang menghalangimu belajar.
          </p>
        </div>
        <div className="card w-full max-w-xs p-4">
          <div className="flex items-center justify-between text-xs text-fog-400">
            <span>Kemajuan materi tersedia</span>
            <span className="font-mono text-fog-200">
              {completed}/{available}
            </span>
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-night-700"
            role="progressbar"
            aria-label="Kemajuan seluruh pelajaran tersedia"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-gold-400" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-xs text-fog-400">{percent}% pelajaran tuntas</p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2" aria-label="Legenda status modul">
        <span className="chip chip-teal">
          <CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Selesai
        </span>
        <span className="chip chip-gold">
          <Play aria-hidden className="h-3.5 w-3.5" /> Sedang berjalan
        </span>
        <span className="chip">
          <Circle aria-hidden className="h-3.5 w-3.5" /> Tersedia
        </span>
      </div>

      <div className="space-y-10">
        {overview.stages.map((stage) => {
          const cards = overview.modules.filter((m) => m.module.stage === stage.stage);
          return (
            <section key={stage.stage} aria-labelledby={`stage-${stage.stage}`}>
              <div className="mb-4 flex flex-col gap-1 border-b border-night-700/70 pb-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">
                    {stage.stage === "ADV" ? "Pengayaan · Tidak wajib untuk kelulusan inti" : `Tahap ${stage.stage}`}
                  </p>
                  <h2 id={`stage-${stage.stage}`} className="mt-1 font-display text-2xl font-bold text-fog-100">
                    {stage.meta.arc}
                  </h2>
                  <p className="mt-1 text-sm text-fog-400">{stage.meta.description}</p>
                </div>
                <span className="chip mt-2 self-start sm:mt-0">{cards.length} modul</span>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {cards.map(({ module, lessons, summary }) => {
                  const meta = VISUAL_META[module.icon];
                  const Icon = meta.icon;
                  const hasLessons = lessons.length > 0;
                  const statusLabel =
                    summary.status === "completed"
                      ? "Selesai"
                      : summary.status === "in_progress"
                        ? "Sedang berjalan"
                        : "Tersedia";
                  return (
                    <article key={module.id} className={`card p-5 ${hasLessons ? "" : "opacity-90"}`}>
                      <div className="flex items-start gap-3.5">
                        <span
                          aria-hidden
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 text-white shadow-inner"
                          style={{ background: meta.background }}
                        >
                          <Icon className="h-6 w-6" strokeWidth={1.5} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-aqua-300">{module.id}</span>
                            <span className="text-[0.7rem] uppercase tracking-wider text-fog-400">{module.arc}</span>
                            <span
                              className={`chip ml-auto ${
                                summary.status === "completed"
                                  ? "chip-teal"
                                  : summary.status === "in_progress"
                                    ? "chip-gold"
                                    : ""
                              }`}
                            >
                              {summary.status === "completed" ? (
                                <CheckCircle2 aria-hidden className="h-3.5 w-3.5" />
                              ) : summary.status === "in_progress" ? (
                                <Play aria-hidden className="h-3.5 w-3.5" />
                              ) : hasLessons ? (
                                <Circle aria-hidden className="h-3.5 w-3.5" />
                              ) : (
                                <Lock aria-hidden className="h-3.5 w-3.5" />
                              )}
                              {statusLabel}
                            </span>
                          </div>
                          <h3 className="mt-1.5 font-display text-xl font-bold text-fog-100">{module.title}</h3>
                          <p className="mt-1 text-sm text-fog-300">{module.tagline}</p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-fog-400">{module.summary}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-fog-400">
                        <span className="chip">
                          <Clock aria-hidden className="h-3.5 w-3.5" /> {module.workloadHours}
                        </span>
                        {module.badge ? (
                          <span className="chip chip-gold">
                            <Sparkles aria-hidden className="h-3.5 w-3.5" /> {module.badge}
                          </span>
                        ) : null}
                        {hasLessons ? (
                          <span className="chip">
                            {lessons.length} pelajaran · {summary.completedLessons} selesai
                          </span>
                        ) : null}
                      </div>

                      {hasLessons ? (
                        <>
                          <ul className="mt-4 space-y-2">
                            {lessons.map(({ lesson, status }) => (
                              <li key={lesson.contentId}>
                                <Link
                                  href={`/pelajaran/${lesson.contentId}`}
                                  className="flex items-center gap-2.5 rounded-xl border border-night-700 bg-night-950/40 px-3 py-2.5 text-sm transition hover:border-aqua-400/50 hover:bg-night-800/60"
                                >
                                  {status === "completed" ? (
                                    <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0 text-aqua-300" />
                                  ) : status === "in_progress" ? (
                                    <Play aria-hidden className="h-4 w-4 shrink-0 text-gold-300" />
                                  ) : (
                                    <Circle aria-hidden className="h-4 w-4 shrink-0 text-fog-400" />
                                  )}
                                  <span className="min-w-0 flex-1">
                                    <span className="block truncate font-medium text-fog-100">{lesson.title}</span>
                                    <span className="block text-xs text-fog-400">
                                      {lesson.estimatedMinutes} menit · {lesson.activities.length} aktivitas
                                    </span>
                                  </span>
                                  <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-fog-400" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link href={`/modul/${module.id}`} className="btn btn-outline btn-sm mt-4">
                            Buka ringkasan modul {module.id}
                            <ArrowRight aria-hidden className="h-4 w-4" />
                          </Link>
                        </>
                      ) : (
                        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-dashed border-night-600 bg-night-950/30 px-3.5 py-3 text-sm text-fog-400">
                          <Lock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>Modul ini belum memiliki pelajaran. Kamu tetap bisa melanjutkan modul lain yang sudah tersedia di kurikulum.</p>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
