"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock,
  ListChecks,
  PenLine,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
} from "lucide-react";
import type { PublicActivity, PublicLesson } from "@/content/public";
import type { LessonProgressSnapshot, SubmitResult } from "@/lib/grading";
import { ActivityCard } from "./ActivityCard";
import { STAGE_INFO } from "./labels";
import { ConceptView, ObjectivesView, StoryView } from "./LessonStatic";
import { MentorPanel, type MentorContext } from "./MentorPanel";
import { OwnershipLabSim } from "./OwnershipLabSim";

type Step = {
  key: string;
  kind: "story" | "objectives" | "precheck" | "concept" | "ownership" | "lab" | "mastery" | "reflection" | "done";
  label: string;
  activities: PublicActivity[];
};

function buildSteps(lesson: PublicLesson) {
  const steps: Step[] = [];
  steps.push({ key: "story", kind: "story", label: "Cerita", activities: [] });
  steps.push({ key: "objectives", kind: "objectives", label: "Tujuan", activities: [] });
  const precheck = lesson.activities.filter((a) => a.stage === "precheck");
  if (precheck.length > 0) steps.push({ key: "precheck", kind: "precheck", label: "Pra-cek", activities: precheck });
  steps.push({ key: "concept", kind: "concept", label: "Konsep", activities: [] });
  if (lesson.ownershipLab) steps.push({ key: "ownership", kind: "ownership", label: "Lab Ownership", activities: [] });
  const lab = lesson.activities.filter((a) => a.stage !== "precheck" && a.stage !== "mastery");
  const labNumberById = new Map<string, number>();
  lab.forEach((a, i) => {
    labNumberById.set(a.id, i + 1);
    steps.push({ key: `lab-${a.id}`, kind: "lab", label: a.title, activities: [a] });
  });
  const mastery = lesson.activities.filter((a) => a.stage === "mastery");
  if (mastery.length > 0) steps.push({ key: "mastery", kind: "mastery", label: "Mastery", activities: mastery });
  steps.push({ key: "reflection", kind: "reflection", label: "Refleksi", activities: [] });
  steps.push({ key: "done", kind: "done", label: "Selesai", activities: [] });
  return {
    steps,
    labActivities: lab,
    masteryActivities: mastery,
    labNumberById,
    masteryStepIndex: steps.findIndex((s) => s.kind === "mastery"),
    reflectionStepIndex: steps.findIndex((s) => s.kind === "reflection"),
    doneStepIndex: steps.length - 1,
  };
}

function shortLabel(step: Step, labNumberById: Map<string, number>): string {
  switch (step.kind) {
    case "story":
      return "Cerita";
    case "objectives":
      return "Tujuan";
    case "precheck":
      return "Pra-cek";
    case "concept":
      return "Konsep";
    case "ownership":
      return "Lab Ownership";
    case "lab":
      return `Lab ${labNumberById.get(step.activities[0]?.id ?? "") ?? ""}`;
    case "mastery":
      return "Mastery";
    case "reflection":
      return "Refleksi";
    case "done":
      return "Selesai";
  }
}

function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

export function LessonWorkspace({
  lesson,
  progress,
  moduleTitle,
  nextLesson,
  prevLesson,
  lessonTitles,
  showTranscripts,
}: {
  lesson: PublicLesson;
  progress: LessonProgressSnapshot;
  moduleTitle: string;
  nextLesson: { contentId: string; title: string } | null;
  prevLesson: { contentId: string; title: string } | null;
  lessonTitles: Record<string, string>;
  showTranscripts: boolean;
}) {
  const router = useRouter();
  const { steps, labActivities, masteryActivities, labNumberById, masteryStepIndex, reflectionStepIndex, doneStepIndex } = useMemo(
    () => buildSteps(lesson),
    [lesson],
  );

  const [stepIndex, setStepIndex] = useState<number>(() => {
    if (progress.status === "completed") return steps.length - 1;
    return Math.min(Math.max(progress.lastStep, 0), steps.length - 2);
  });
  const [visited, setVisited] = useState<Set<number>>(() => new Set([stepIndex]));
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => new Set(progress.completedActivityIds));
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set(progress.revealedSolutionIds));
  const [status, setStatus] = useState<"in_progress" | "completed">(progress.status);
  const [completedAt, setCompletedAt] = useState<string | null>(progress.completedAt);
  const [xp, setXp] = useState(progress.xpForLesson);
  const [reflectionText, setReflectionText] = useState(progress.reflection ?? "");
  const [reflectionBusy, setReflectionBusy] = useState(false);
  const [reflectionError, setReflectionError] = useState<string | null>(null);
  const [reflectionFeedback, setReflectionFeedback] = useState<{
    message: string;
    completed: boolean;
    missingMastery?: string[];
    nextReviewAt?: string;
  } | null>(null);
  const [mentor, setMentor] = useState<MentorContext | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const topRef = useRef<HTMLDivElement>(null);
  const mentorKeyRef = useRef(0);

  const savingRef = useRef(false);
  const pendingStepRef = useRef<number | null>(null);

  const flushSave = useCallback(async (): Promise<void> => {
    if (savingRef.current) return;
    const step = pendingStepRef.current;
    if (step === null) return;
    pendingStepRef.current = null;
    savingRef.current = true;
    setSaveState("saving");
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(lesson.contentId)}/progress`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lastStep: step }),
      });
      if (!res.ok) throw new Error("save failed");
      if (pendingStepRef.current === null) setSaveState("saved");
    } catch {
      if (pendingStepRef.current === null) setSaveState("error");
    } finally {
      savingRef.current = false;
      if (pendingStepRef.current !== null) void flushSave();
    }
  }, [lesson.contentId]);

  const queueSave = useCallback(
    (step: number) => {
      pendingStepRef.current = step;
      void flushSave();
    },
    [flushSave],
  );

  const goTo = useCallback(
    (index: number, options?: { save?: boolean }) => {
      const target = Math.max(0, Math.min(steps.length - 1, index));
      setStepIndex(target);
      setVisited((prev) => (prev.has(target) ? prev : new Set(prev).add(target)));
      setMentor(null);
      requestAnimationFrame(() => {
        const reduce =
          document.documentElement.dataset.reducedMotion === "true" ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        topRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      });
      if (options?.save !== false) queueSave(target);
    },
    [queueSave, steps.length],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast((cur) => (cur && cur.id === toast.id ? null : cur));
    }, 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast({ id: Date.now(), text });
  }

  function openMentor(activityId: string | null, activityTitle: string | null, hintsRevealed: number) {
    mentorKeyRef.current += 1;
    setMentor({ key: mentorKeyRef.current, activityId, activityTitle, hintsRevealed });
  }

  function handleCompleted(activityId: string, result: SubmitResult) {
    setCompletedIds((prev) => (prev.has(activityId) ? prev : new Set(prev).add(activityId)));
    if (result.xpAwarded > 0) setXp((v) => v + result.xpAwarded);
    const parts: string[] = [];
    if (result.xpAwarded > 0) parts.push(`+${result.xpAwarded} XP`);
    else if (result.alreadyCompleted) parts.push("Aktivitas sudah pernah selesai — tanpa XP tambahan");
    if (result.review) parts.push(`Review berikutnya dalam ${result.review.intervalDays} hari`);
    if (parts.length > 0) showToast(parts.join(" · "));
    router.refresh();
  }

  function handleRevealed(activityId: string) {
    setRevealedIds((prev) => (prev.has(activityId) ? prev : new Set(prev).add(activityId)));
  }

  async function handleReflectionSubmit() {
    setReflectionBusy(true);
    setReflectionError(null);
    try {
      const res = await fetch(`/api/lessons/${encodeURIComponent(lesson.contentId)}/reflection`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: reflectionText }),
      });
      const json = (await res.json()) as
        | {
            ok: true;
            completed: boolean;
            xpAwarded: number;
            message: string;
            missingMastery?: string[];
            nextReviewAt?: string;
            badges: string[];
          }
        | { ok: false; error: string };
      if (!json.ok) {
        setReflectionError(json.error || "Refleksi gagal disimpan.");
        return;
      }
      setReflectionFeedback({
        message: json.message,
        completed: json.completed,
        missingMastery: json.missingMastery,
        nextReviewAt: json.nextReviewAt,
      });
      if (json.xpAwarded > 0) setXp((v) => v + json.xpAwarded);
      if (json.completed) {
        if (status !== "completed") {
          setStatus("completed");
          setCompletedAt(new Date().toISOString());
        }
        showToast(json.xpAwarded > 0 ? `Pelajaran tuntas! +${json.xpAwarded} XP` : "Pelajaran tuntas!");
        router.refresh();
        goTo(doneStepIndex, { save: false });
      } else {
        router.refresh();
      }
    } catch {
      setReflectionError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setReflectionBusy(false);
    }
  }

  const totalActivities = lesson.activities.length;
  const completedCount = lesson.activities.filter((a) => completedIds.has(a.id)).length;
  const activityPercent = totalActivities === 0 ? 0 : Math.round((completedCount / totalActivities) * 100);
  const masteryRemaining = masteryActivities.filter((a) => !completedIds.has(a.id));

  function isStepMarkedDone(step: Step, index: number): boolean {
    switch (step.kind) {
      case "lab":
      case "mastery":
        return step.activities.every((a) => completedIds.has(a.id));
      case "reflection":
      case "done":
        return status === "completed";
      case "precheck":
        return false;
      default:
        return visited.has(index) && index < stepIndex;
    }
  }

  function nextButtonLabel(next: Step): string {
    switch (next.kind) {
      case "precheck":
        return "Mulai pra-cek";
      case "concept":
        return "Baca konsep";
      case "ownership":
        return "Coba lab ownership";
      case "lab":
        return "Ke lab aktivitas";
      case "mastery":
        return "Ke mastery check";
      case "reflection":
        return "Tulis refleksi";
      case "done":
        return "Lihat ringkasan";
      default:
        return "Lanjut";
    }
  }

  const step = steps[stepIndex];
  const saveLabel =
    saveState === "saving" ? "Menyimpan posisi..." : saveState === "saved" ? "Posisi belajar tersimpan" : saveState === "error" ? "Gagal menyimpan posisi" : "";

  return (
    <div className="space-y-6">
      {/* Header pelajaran */}
      <header className="card relative overflow-hidden p-5 sm:p-6">
        <div aria-hidden className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-aqua-500/10 blur-3xl" />
        <div className="relative">
          <nav aria-label="Remah roti" className="flex flex-wrap items-center gap-1.5 text-xs text-fog-400">
            <Link href="/kurikulum" className="rounded hover:text-aqua-200">
              Kurikulum
            </Link>
            <span aria-hidden>/</span>
            <Link href={`/modul/${lesson.moduleId}`} className="rounded font-mono text-aqua-300 hover:text-aqua-200">
              {lesson.moduleId}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-fog-300">{moduleTitle}</span>
          </nav>

          <div className="mt-3 flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-teal font-mono">{lesson.moduleId}</span>
                <span className="chip">
                  <Clock aria-hidden className="h-3.5 w-3.5" /> {lesson.estimatedMinutes} menit
                </span>
                {status === "completed" ? (
                  <span className="chip chip-gold">
                    <Trophy aria-hidden className="h-3.5 w-3.5" /> Pelajaran tuntas
                  </span>
                ) : (
                  <span className="chip">Sedang berjalan</span>
                )}
              </div>
              <h1 className="mt-3 font-display text-2xl font-bold leading-tight text-fog-100 sm:text-3xl">
                {lesson.order}. {lesson.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fog-300">{lesson.subtitle}</p>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 lg:w-64">
              <div className="rounded-xl border border-night-700 bg-night-950/50 px-3.5 py-3">
                <div className="flex items-center justify-between text-xs text-fog-400">
                  <span>Aktivitas selesai</span>
                  <span className="font-mono text-fog-100">
                    {completedCount}/{totalActivities}
                  </span>
                </div>
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-night-700"
                  role="progressbar"
                  aria-label="Kemajuan aktivitas pelajaran"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={activityPercent}
                >
                  <div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-gold-400 transition-all" style={{ width: `${activityPercent}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-gold-200">
                    <Star aria-hidden className="h-3.5 w-3.5" /> {xp} XP pelajaran ini
                  </span>
                  <button type="button" onClick={() => openMentor(null, null, 0)} className="inline-flex items-center gap-1 rounded text-aqua-300 hover:text-aqua-200">
                    <Bot aria-hidden className="h-3.5 w-3.5" /> Tanya Mentor
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stepper */}
      <nav aria-label="Langkah pelajaran" className="card p-2">
        <ol className="relative flex items-center gap-1 overflow-x-auto pb-0.5">
          {steps.map((s, i) => {
            const active = i === stepIndex;
            const complete = isStepMarkedDone(s, i);
            return (
              <li key={s.key} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={active ? "step" : undefined}
                  className={`flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-aqua-500/15 text-aqua-100 shadow-[inset_0_0_0_1px_var(--color-aqua-400)]"
                      : "text-fog-300 hover:bg-night-800 hover:text-fog-100"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] font-bold ${
                      complete ? "bg-aqua-400 text-night-950" : active ? "bg-aqua-400/25 text-aqua-100" : "bg-night-700 text-fog-300"
                    }`}
                    aria-hidden
                  >
                    {complete ? <Check className="h-3 w-3" /> : i + 1}
                  </span>
                  <span className="whitespace-nowrap">{shortLabel(s, labNumberById)}</span>
                  {complete ? <span className="sr-only"> (selesai)</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div ref={topRef} className="scroll-mt-24" aria-hidden />

      <div className={mentor ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]" : ""}>
        <div className="min-w-0 animate-rise" key={step.key}>
          {/* ------------------------------- CERITA ------------------------------- */}
          {step.kind === "story" ? <StoryView story={lesson.story} showTranscripts={showTranscripts} /> : null}

          {/* ------------------------------ TUJUAN ------------------------------- */}
          {step.kind === "objectives" ? (
            <ObjectivesView
              objectives={lesson.objectives}
              prerequisites={lesson.prerequisites}
              lessonTitles={lessonTitles}
              totalActivities={totalActivities}
              estimatedMinutes={lesson.estimatedMinutes}
            />
          ) : null}

          {/* ------------------------------ PRA-CEK ------------------------------ */}
          {step.kind === "precheck" ? (
            <section aria-labelledby="precheck-heading" className="space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Pemanasan · tanpa XP</p>
                <h2 id="precheck-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                  Pra-cek: apa yang sudah kamu tahu?
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
                  Jawab dengan jujur sesuai dugaanmu. Pra-cek tidak memberi XP dan tidak memengaruhi penilaian—fungsinya hanya membantumu melihat titik awal sebelum membaca konsep.
                </p>
              </div>
              {step.activities.map((activity) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  completed={completedIds.has(activity.id)}
                  revealedInitially={revealedIds.has(activity.id)}
                  onCompleted={handleCompleted}
                  onRevealed={handleRevealed}
                  onAskMentor={(activityId, hints) => openMentor(activityId, activity.title, hints)}
                />
              ))}
            </section>
          ) : null}

          {/* ------------------------------ KONSEP ------------------------------- */}
          {step.kind === "concept" ? (
            <section aria-labelledby="konsep-heading">
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Ruang baca</p>
                <h2 id="konsep-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                  Konsep inti
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
                  Baca dengan tenang. Setelah ini kamu akan mempraktikkannya di lab kode Rust sungguhan—tidak ada XP yang diberikan hanya karena membaca.
                </p>
              </div>
              <ConceptView concept={lesson.concept} workedExample={lesson.workedExample} />
            </section>
          ) : null}

          {/* --------------------------- LAB OWNERSHIP --------------------------- */}
          {step.kind === "ownership" ? (
            <section aria-labelledby="ownership-heading" className="space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Simulasi interaktif</p>
                <h2 id="ownership-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                  Lab Hukum Ownership
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
                  Jalankan kode baris demi baris dan lihat siapa pemilik data, siapa yang meminjam, dan kapan borrow checker berkata &ldquo;tidak&rdquo;. Pilih skenario, lalu tekan &ldquo;Langkah berikutnya&rdquo;.
                </p>
              </div>
              <OwnershipLabSim />
            </section>
          ) : null}

          {/* -------------------------------- LAB -------------------------------- */}
          {step.kind === "lab" && step.activities[0] ? (
            <section aria-labelledby="lab-heading" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">
                    Lab {labNumberById.get(step.activities[0].id)} dari {labActivities.length}
                  </p>
                  <h2 id="lab-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                    Praktik: {STAGE_INFO[step.activities[0].stage].label}
                  </h2>
                </div>
              </div>
              <ActivityCard
                key={step.activities[0].id}
                activity={step.activities[0]}
                indexLabel={`Lab ${labNumberById.get(step.activities[0].id)}/${labActivities.length}`}
                completed={completedIds.has(step.activities[0].id)}
                revealedInitially={revealedIds.has(step.activities[0].id)}
                onCompleted={handleCompleted}
                onRevealed={handleRevealed}
                onAskMentor={(activityId, hints) => openMentor(activityId, step.activities[0].title, hints)}
              />
            </section>
          ) : null}

          {/* ------------------------------ MASTERY ------------------------------ */}
          {step.kind === "mastery" ? (
            <section aria-labelledby="mastery-heading" className="space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Gerbang penguasaan</p>
                <h2 id="mastery-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                  Mastery check
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
                  Lulus semua mastery check adalah syarat pelajaran dinyatakan tuntas. Setiap mastery check yang belum pernah lulus memberi XP saat pertama kali lulus, dan kelulusan membuat kartu review otomatis untuk besok.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="chip chip-gold">
                    <Target aria-hidden className="h-3.5 w-3.5" /> {masteryActivities.length - masteryRemaining.length}/{masteryActivities.length} lulus
                  </span>
                  <span className="chip">XP tidak diberikan untuk percobaan yang salah</span>
                </div>
              </div>
              {step.activities.map((activity, i) => (
                <ActivityCard
                  key={activity.id}
                  activity={activity}
                  indexLabel={`Mastery ${i + 1}/${step.activities.length}`}
                  completed={completedIds.has(activity.id)}
                  revealedInitially={revealedIds.has(activity.id)}
                  onCompleted={handleCompleted}
                  onRevealed={handleRevealed}
                  onAskMentor={(activityId, hints) => openMentor(activityId, activity.title, hints)}
                />
              ))}
              {masteryRemaining.length === 0 ? (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-aqua-400/45 bg-aqua-500/10 p-5 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-aqua-300" />
                    <div>
                      <p className="font-display text-lg font-bold text-fog-100">Semua mastery check lulus!</p>
                      <p className="mt-0.5 text-sm text-fog-300">Langkah terakhir: tulis refleksimu untuk menuntaskan pelajaran ini.</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => goTo(reflectionStepIndex)} className="btn btn-gold btn-sm shrink-0">
                    <PenLine aria-hidden className="h-4 w-4" /> Tulis refleksi
                  </button>
                </div>
              ) : null}
            </section>
          ) : null}

          {/* ------------------------------ REFLEKSI ------------------------------ */}
          {step.kind === "reflection" ? (
            <section aria-labelledby="refleksi-heading" className="card p-6">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Metakognisi · +12 XP sekali</p>
              <h2 id="refleksi-heading" className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
                <PenLine aria-hidden className="h-6 w-6 text-gold-300" /> Refleksi
              </h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-fog-200">{lesson.reflection.prompt}</p>

              <label htmlFor="refleksi" className="mt-5 block text-sm font-semibold text-fog-200">
                Tulis refleksimu dengan kata-katamu sendiri
              </label>
              <textarea
                id="refleksi"
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                rows={6}
                maxLength={5000}
                placeholder={lesson.reflection.placeholder ?? "Hal yang paling membantuku memahami pelajaran ini adalah..."}
                className="code-textarea mt-1.5 min-h-0 font-sans"
                aria-describedby="refleksi-hint"
              />
              <div id="refleksi-hint" className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className={reflectionText.trim().length < lesson.reflection.minLength ? "text-fog-400" : "text-aqua-300"}>
                  {reflectionText.trim().length} / {lesson.reflection.minLength} karakter minimum
                </span>
                <span className="text-fog-400">Refleksi terakhir bisa kamu perbarui kapan saja; XP hanya diberikan sekali.</span>
              </div>

              {status === "completed" ? (
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-aqua-500/35 bg-aqua-500/10 px-3.5 py-3 text-sm text-aqua-100">
                  <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                  Pelajaran ini sudah tuntas. Menyimpan ulang refleksi akan memperbarui catatanmu tanpa XP tambahan.
                </p>
              ) : masteryRemaining.length > 0 ? (
                <div className="mt-4 rounded-xl border border-gold-400/40 bg-gold-400/10 px-3.5 py-3 text-sm text-gold-100">
                  <p className="font-semibold">Kamu masih punya {masteryRemaining.length} mastery check yang belum lulus.</p>
                  <p className="mt-0.5 text-xs text-fog-300">
                    Refleksi boleh ditulis sekarang dan akan tersimpan, tetapi pelajaran baru tuntas setelah semua mastery check lulus.
                  </p>
                  <button type="button" onClick={() => goTo(masteryStepIndex)} className="btn btn-outline btn-sm mt-2.5">
                    <Target aria-hidden className="h-4 w-4" /> Buka mastery check
                  </button>
                </div>
              ) : null}

              {reflectionError ? (
                <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/50 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-100">
                  <CircleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> {reflectionError}
                </p>
              ) : null}

              {reflectionFeedback ? (
                <div
                  role="status"
                  className={`mt-4 rounded-xl border px-4 py-3.5 text-sm ${
                    reflectionFeedback.completed
                      ? "border-aqua-400/50 bg-aqua-500/10 text-aqua-100"
                      : "border-gold-400/45 bg-gold-400/10 text-gold-100"
                  }`}
                >
                  <p className="font-semibold">{reflectionFeedback.message}</p>
                  {reflectionFeedback.missingMastery && reflectionFeedback.missingMastery.length > 0 ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-fog-200">
                      {reflectionFeedback.missingMastery.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ul>
                  ) : null}
                  {reflectionFeedback.nextReviewAt ? (
                    <p className="mt-1.5 text-xs text-fog-300">
                      Review pertama dijadwalkan {formatDate(reflectionFeedback.nextReviewAt)}.
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleReflectionSubmit()}
                  disabled={reflectionBusy || reflectionText.trim().length < lesson.reflection.minLength}
                  className="btn btn-primary"
                >
                  <PenLine aria-hidden className="h-4 w-4" />
                  {reflectionBusy ? "Menyimpan refleksi..." : status === "completed" ? "Perbarui refleksi" : "Simpan refleksi & selesaikan pelajaran"}
                </button>
                {reflectionText.trim().length < lesson.reflection.minLength ? (
                  <span className="text-xs text-fog-400">Tulis minimal {lesson.reflection.minLength} karakter agar refleksi cukup bermakna.</span>
                ) : null}
              </div>
            </section>
          ) : null}

          {/* ------------------------------- SELESAI ------------------------------- */}
          {step.kind === "done" ? (
            status === "completed" ? (
              <section aria-labelledby="selesai-heading" className="card relative overflow-hidden p-6 text-center sm:p-10">
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-gold-400/15 blur-3xl" />
                <div className="relative">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-night-950 shadow-lg">
                    <Trophy aria-hidden className="h-8 w-8" />
                  </span>
                  <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-gold-300">Pelajaran tuntas</p>
                  <h2 id="selesai-heading" className="mt-2 font-display text-3xl font-bold text-fog-100 sm:text-4xl">
                    Kerja bagus! Bukti belajarmu tercatat.
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-fog-300">
                    Kamu sudah menuntaskan <strong className="text-fog-100">{lesson.title}</strong>. Pengetahuan ini akan dijadwalkan untuk diulang agar bertahan di ingatan jangka panjang.
                  </p>

                  <dl className="mx-auto mt-7 grid max-w-2xl gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-night-700 bg-night-950/50 px-4 py-3.5">
                      <dt className="text-xs text-fog-400">XP pelajaran ini</dt>
                      <dd className="mt-1 font-display text-2xl font-bold text-gold-200">{xp}</dd>
                    </div>
                    <div className="rounded-xl border border-night-700 bg-night-950/50 px-4 py-3.5">
                      <dt className="text-xs text-fog-400">Aktivitas selesai</dt>
                      <dd className="mt-1 font-display text-2xl font-bold text-fog-100">
                        {completedCount}
                        <span className="text-base font-normal text-fog-400">/{totalActivities}</span>
                      </dd>
                    </div>
                    <div className="rounded-xl border border-night-700 bg-night-950/50 px-4 py-3.5">
                      <dt className="text-xs text-fog-400">Tuntas pada</dt>
                      <dd className="mt-1 text-sm font-semibold text-fog-100">{formatDate(completedAt)}</dd>
                    </div>
                  </dl>

                  <div className="mx-auto mt-5 flex max-w-2xl items-start gap-3 rounded-2xl border border-aqua-500/30 bg-aqua-500/5 px-4 py-3.5 text-left">
                    <Repeat2 aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-aqua-300" />
                    <p className="text-sm leading-relaxed text-fog-300">
                      <strong className="text-fog-100">Review berjadwal sudah dibuat.</strong> Kartu review pertamamu jatuh tempo besok (+1 hari). Setiap jawaban benar memberi +6 XP dan memperpanjang interval: 1 → 3 → 7 → 14 → 30 hari. Jawaban salah mengembalikan jadwal ke besok.
                    </p>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    {nextLesson ? (
                      <Link href={`/pelajaran/${nextLesson.contentId}`} className="btn btn-gold">
                        Pelajaran berikutnya: {nextLesson.title} <ArrowRight aria-hidden className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Link href="/dashboard" className="btn btn-gold">
                        Kembali ke dashboard <ArrowRight aria-hidden className="h-4 w-4" />
                      </Link>
                    )}
                    <Link href="/review" className="btn btn-outline">
                      <Repeat2 aria-hidden className="h-4 w-4" /> Buka review
                    </Link>
                    <Link href="/skill-map" className="btn btn-outline">
                      <Sparkles aria-hidden className="h-4 w-4" /> Lihat peta skill
                    </Link>
                  </div>
                  {prevLesson ? (
                    <p className="mt-5 text-xs text-fog-400">
                      Ingin mengulang?{" "}
                      <Link href={`/pelajaran/${prevLesson.contentId}`} className="text-aqua-300 underline underline-offset-4 hover:text-aqua-200">
                        {prevLesson.title}
                      </Link>
                    </p>
                  ) : null}
                </div>
              </section>
            ) : (
              <section aria-labelledby="belum-selesai-heading" className="card p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/15 text-gold-200">
                    <ListChecks aria-hidden className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 id="belum-selesai-heading" className="font-display text-2xl font-bold text-fog-100">
                      Pelajaran ini belum tuntas
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-fog-300">
                      Selesaikan daftar berikut agar pelajaran tercatat selesai dan kartu review dibuat.
                    </p>
                  </div>
                </div>
                <ul className="mt-5 space-y-2.5">
                  <li className="flex items-center justify-between gap-3 rounded-xl border border-night-700 bg-night-950/40 px-4 py-3 text-sm">
                    <span className="flex items-center gap-2 text-fog-200">
                      {masteryRemaining.length === 0 ? (
                        <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-300" />
                      ) : (
                        <Target aria-hidden className="h-4 w-4 text-fog-400" />
                      )}
                      Mastery check lulus ({masteryActivities.length - masteryRemaining.length}/{masteryActivities.length})
                    </span>
                    {masteryRemaining.length > 0 ? (
                      <button type="button" onClick={() => goTo(masteryStepIndex)} className="btn btn-outline btn-sm">
                        Buka mastery
                      </button>
                    ) : null}
                  </li>
                  <li className="flex items-center justify-between gap-3 rounded-xl border border-night-700 bg-night-950/40 px-4 py-3 text-sm">
                    <span className="flex items-center gap-2 text-fog-200">
                      <PenLine aria-hidden className="h-4 w-4 text-fog-400" />
                      Refleksi tertulis (minimal {lesson.reflection.minLength} karakter)
                    </span>
                    <button type="button" onClick={() => goTo(reflectionStepIndex)} className="btn btn-outline btn-sm">
                      Tulis refleksi
                    </button>
                  </li>
                </ul>
                <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-fog-400">
                  <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
                  Aktivitas lain di luar mastery check boleh belum selesai—namun setiap aktivitas yang lulus memberi bukti dan XP. Kamu tetap bisa kembali ke langkah mana pun lewat navigasi di atas.
                </p>
              </section>
            )
          ) : null}

          {/* Navigasi bawah */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-night-700/70 pt-5">
            {stepIndex > 0 ? (
              <button type="button" onClick={() => goTo(stepIndex - 1)} className="btn btn-outline btn-sm">
                <ArrowLeft aria-hidden className="h-4 w-4" /> Sebelumnya
              </button>
            ) : (
              <Link href={`/modul/${lesson.moduleId}`} className="btn btn-ghost btn-sm">
                <ArrowLeft aria-hidden className="h-4 w-4" /> Modul {lesson.moduleId}
              </Link>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-fog-400" aria-live="polite">
                {saveLabel}
              </span>
              {stepIndex < steps.length - 1 ? (
                <button type="button" onClick={() => goTo(stepIndex + 1)} className="btn btn-primary btn-sm">
                  {nextButtonLabel(steps[stepIndex + 1])} <ArrowRight aria-hidden className="h-4 w-4" />
                </button>
              ) : nextLesson ? (
                <Link href={`/pelajaran/${nextLesson.contentId}`} className="btn btn-gold btn-sm">
                  Pelajaran berikutnya <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              ) : null}
            </div>
          </div>
        </div>

        {/* Mentor */}
        {mentor ? (
          <aside className="order-first xl:order-last" aria-label="Panel AI Mentor">
            <div className="xl:sticky xl:top-20">
              <MentorPanel
                key={mentor.key}
                lessonId={lesson.contentId}
                lessonTitle={lesson.title}
                context={mentor}
                onClose={() => setMentor(null)}
              />
            </div>
          </aside>
        ) : null}
      </div>

      {/* Toast XP */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-5 right-5 z-50">
        {toast ? (
          <div className="animate-rise flex items-center gap-2.5 rounded-2xl border border-gold-400/50 bg-night-900/95 px-4 py-3 text-sm font-semibold text-gold-100 shadow-2xl backdrop-blur">
            <Sparkles aria-hidden className="h-4 w-4 text-gold-300" />
            {toast.text}
          </div>
        ) : null}
      </div>
    </div>
  );
}
