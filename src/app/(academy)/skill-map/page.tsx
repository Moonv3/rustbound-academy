import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CheckCircle2, Compass, Target } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { getSkillMapData } from "@/lib/queries";
import { MASTERY_META } from "@/lib/progress";

export const metadata: Metadata = { title: "Peta Skill" };

const LEVEL_STYLES: Record<number, string> = {
  0: "border-night-600 bg-night-900 text-fog-400",
  1: "border-sky-400/40 bg-sky-500/10 text-sky-200",
  2: "border-aqua-400/40 bg-aqua-500/10 text-aqua-200",
  3: "border-gold-400/50 bg-gold-400/10 text-gold-100",
  4: "border-gold-300/70 bg-gradient-to-br from-gold-400/25 to-aqua-500/10 text-gold-100",
};

const LEVEL_BAR: Record<number, string> = {
  0: "bg-night-600",
  1: "bg-sky-400",
  2: "bg-aqua-400",
  3: "bg-gold-400",
  4: "bg-gradient-to-r from-gold-300 to-aqua-400",
};

export default async function SkillMapPage() {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const data = await getSkillMapData(user.id);
  const { levelCounts, objectivesTotal, objectivesMastered } = data;
  const percent = objectivesTotal === 0 ? 0 : Math.round((objectivesMastered / objectivesTotal) * 100);
  const nextObjective = data.lessons.flatMap((l) => l.objectives.map((o) => ({ ...o, lesson: l }))).find((o) => o.level < 3);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Bukti, bukan tebakan</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Peta Skill</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
            Setiap tujuan pembelajaran punya level 0–4 yang hanya naik ketika server mencatat bukti: latihan yang benar, mastery check yang lulus, dan refleksi yang ditulis. Membaca materi saja tidak menaikkan level.
          </p>
        </div>
        <div className="card w-full max-w-xs p-4">
          <div className="flex items-center justify-between text-xs text-fog-400">
            <span>Tujuan dikuasai (L3+)</span>
            <span className="font-mono text-fog-200">
              {objectivesMastered}/{objectivesTotal}
            </span>
          </div>
          <div
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-night-700"
            role="progressbar"
            aria-label="Persentase tujuan yang dikuasai"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-gold-400" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-xs text-fog-400">{percent}% tujuan pembelajaran tersedia sudah dikuasai mandiri</p>
        </div>
      </header>

      {nextObjective ? (
        <section className="card flex flex-col justify-between gap-4 border-aqua-400/30 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-aqua-500/15 text-aqua-200">
              <Compass aria-hidden className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-aqua-300">Langkah berikutnya</p>
              <p className="mt-1 text-sm font-semibold text-fog-100">{nextObjective.text}</p>
              <p className="mt-0.5 text-xs text-fog-400">
                {nextObjective.lesson.moduleId} · {nextObjective.lesson.lessonTitle} · saat ini {MASTERY_META[nextObjective.level].short} ({MASTERY_META[nextObjective.level].label})
              </p>
            </div>
          </div>
          <Link href={`/pelajaran/${nextObjective.lesson.lessonId}`} className="btn btn-primary btn-sm shrink-0">
            Lanjutkan belajar <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </section>
      ) : (
        <section className="card flex items-start gap-3 border-gold-400/40 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-200">
            <CheckCircle2 aria-hidden className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold text-gold-100">Semua tujuan M0–M15 sudah dikuasai mandiri!</p>
            <p className="mt-1 text-sm text-fog-300">
              Pertahankan lewat review berjadwal dan telusuri kembali modul mana pun untuk memperdalam konsep atau mengulang lab.
            </p>
          </div>
        </section>
      )}

      <section aria-labelledby="distribusi-heading" className="card p-6">
        <h2 id="distribusi-heading" className="font-display text-xl font-bold text-fog-100">
          Distribusi level
        </h2>
        <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-night-800" aria-hidden>
          {[1, 2, 3, 4].map((level) =>
            levelCounts[level] > 0 ? (
              <div
                key={level}
                className={LEVEL_BAR[level]}
                style={{ width: `${(levelCounts[level] / Math.max(1, objectivesTotal)) * 100}%` }}
              />
            ) : null,
          )}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {[4, 3, 2, 1, 0].map((level) => (
            <div key={level} className={`rounded-xl border px-3.5 py-3 ${LEVEL_STYLES[level]}`}>
              <dt className="flex items-center gap-1.5 text-xs font-semibold">
                <span className={`inline-block h-2 w-2 rounded-full ${LEVEL_BAR[level]}`} aria-hidden />
                {MASTERY_META[level].short} · {MASTERY_META[level].label}
              </dt>
              <dd className="mt-1 font-display text-2xl font-bold">{levelCounts[level] ?? 0}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-fog-400">
          L1 Mengenali: benar di latihan awal · L2 Menerapkan dengan panduan: lulus latihan terbimbing · L3 Menguasai mandiri: lulus mastery check · L4 Menguasai + refleksi: mastery lulus dan refleksi tertulis.
        </p>
      </section>

      <div className="space-y-8">
        {data.lessons.map((lesson) => (
          <section key={lesson.lessonId} aria-labelledby={`skill-${lesson.lessonId}`} className="card p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="chip chip-teal font-mono">{lesson.moduleId}</span>
                  <span className="text-fog-400">{lesson.moduleTitle}</span>
                </p>
                <h2 id={`skill-${lesson.lessonId}`} className="mt-2 font-display text-xl font-bold text-fog-100">
                  {lesson.order}. {lesson.lessonTitle}
                </h2>
              </div>
              <Link href={`/pelajaran/${lesson.lessonId}`} className="btn btn-outline btn-sm shrink-0 self-start">
                Buka pelajaran <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>
            <ul className="mt-4 space-y-3">
              {lesson.objectives.map((objective) => (
                <li key={objective.id} className="rounded-xl border border-night-700 bg-night-950/40 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-2.5">
                      <Target aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-aqua-300" />
                      <p className="text-sm leading-relaxed text-fog-100">{objective.text}</p>
                    </div>
                    <span className={`chip shrink-0 self-start border ${LEVEL_STYLES[objective.level]}`}>
                      {MASTERY_META[objective.level].short} · {MASTERY_META[objective.level].label}
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden>
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 rounded-full ${objective.level >= step ? LEVEL_BAR[objective.level] : "bg-night-700"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-fog-400">
                    {objective.evidenceCount > 0
                      ? `${objective.evidenceCount} bukti tercatat${objective.assessedAt ? ` · diperbarui ${new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(objective.assessedAt))}` : ""}`
                      : "Belum ada bukti. Selesaikan aktivitas dan mastery check pelajaran ini."}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
