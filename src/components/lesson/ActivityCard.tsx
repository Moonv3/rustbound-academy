"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  CheckCircle2,
  CircleAlert,
  CircleHelp,
  Eye,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Send,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import type { PublicActivity } from "@/content/public";
import type { SubmitResult } from "@/lib/grading";
import { CodeLab } from "./CodeLab";
import { KIND_LABEL, STAGE_INFO } from "./labels";

type SubmitError = { ok: false; error: string; code?: string };
type SubmitResponse = SubmitResult | SubmitError;

export type ActivityCardProps = {
  activity: PublicActivity;
  indexLabel?: string;
  completed: boolean;
  revealedInitially: boolean;
  onCompleted: (activityId: string, result: SubmitResult) => void;
  onRevealed: (activityId: string) => void;
  onAskMentor: (activityId: string, hintsRevealed: number) => void;
};

export function ActivityCard({
  activity,
  indexLabel,
  completed,
  revealedInitially,
  onCompleted,
  onRevealed,
  onAskMentor,
}: ActivityCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<{ text: string; xpForfeited: boolean } | null>(null);
  const [confirmingSolution, setConfirmingSolution] = useState(false);
  const [revealingSolution, setRevealingSolution] = useState(false);
  const hints = "hints" in activity && activity.hints ? activity.hints : [];
  const stage = STAGE_INFO[activity.stage];
  const isDone = completed || Boolean(result?.passed);

  async function submit(body: Record<string, unknown>): Promise<SubmitResult | null> {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${encodeURIComponent(activity.id)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...body, hintsRevealed: hintsShown }),
      });
      const json = (await res.json()) as SubmitResponse;
      if (!json.ok) {
        setError(json.error || "Jawaban gagal dikirim.");
        return null;
      }
      setResult(json);
      if (json.passed) onCompleted(activity.id, json);
      return json;
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu lalu coba lagi.");
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  async function revealSolution() {
    setRevealingSolution(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${encodeURIComponent(activity.id)}/solution`, { method: "POST" });
      const json = (await res.json()) as { ok: true; solution: string; xpForfeited: boolean } | SubmitError;
      if (!json.ok) {
        setError(json.error || "Solusi gagal dibuka.");
        return;
      }
      setSolution({ text: json.solution, xpForfeited: json.xpForfeited });
      setConfirmingSolution(false);
      onRevealed(activity.id);
    } catch {
      setError("Tidak dapat terhubung ke server untuk membuka solusi.");
    } finally {
      setRevealingSolution(false);
    }
  }

  const xpNote = (r: SubmitResult): string => {
    if (r.xpAwarded > 0) return `+${r.xpAwarded} XP`;
    if (activity.stage === "precheck") return "Tanpa XP (pra-cek)";
    if (r.alreadyCompleted) return "Sudah pernah selesai — tidak ada XP tambahan";
    if (revealedInitially || solution) return "XP aktivitas ini hangus karena solusi contoh dibuka sebelum selesai";
    return "Tidak ada XP";
  };

  return (
    <article className="card p-5 sm:p-6" aria-label={`Aktivitas: ${activity.title}`}>
      <header className="flex flex-wrap items-center gap-2">
        <span className="chip chip-teal">{stage.label}</span>
        <span className="chip">{KIND_LABEL[activity.kind]}</span>
        {indexLabel ? <span className="chip font-mono">{indexLabel}</span> : null}
        <span className="ml-auto flex items-center gap-2">
          {isDone ? (
            <span className="chip chip-teal">
              <CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Selesai
            </span>
          ) : null}
          {activity.xp > 0 && activity.stage !== "precheck" ? (
            <span className="chip chip-gold">
              <Sparkles aria-hidden className="h-3.5 w-3.5" /> +{activity.xp} XP
            </span>
          ) : null}
        </span>
      </header>

      <h3 className="mt-3 font-display text-xl font-bold text-fog-100 sm:text-2xl">{activity.title}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-fog-200">{activity.prompt}</p>
      <p className="mt-1.5 text-xs text-fog-400">{stage.hint}</p>

      <div className="mt-5">
        {activity.kind === "quiz" || activity.kind === "prediction" ? (
          <ChoiceActivity
            activity={activity}
            result={result}
            submitting={submitting}
            locked={isDone}
            onSubmit={(choice, reason) => submit({ choice, ...(reason !== undefined ? { reason } : {}) })}
          />
        ) : null}
        {activity.kind === "parsons" ? (
          <ParsonsActivity
            key={activity.id}
            activity={activity}
            result={result}
            submitting={submitting}
            locked={isDone}
            onSubmit={(order) => submit({ order })}
          />
        ) : null}
        {activity.kind === "code-test" || activity.kind === "code-run" ? (
          <CodeLab
            activity={activity}
            result={result}
            submitting={submitting}
            onSubmit={(source) => {
              void submit({ source });
            }}
          />
        ) : null}
        {activity.kind === "explain" ? (
          <ExplainActivity
            activity={activity}
            result={result}
            submitting={submitting}
            locked={isDone}
            onSubmit={(text) => submit({ text })}
          />
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-rose-400/50 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-100">
          <CircleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      ) : null}

      {result ? (
        <div
          role="status"
          className={`mt-5 rounded-xl border p-4 ${
            result.passed ? "border-aqua-400/50 bg-aqua-500/10" : "border-gold-400/45 bg-gold-400/10"
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {result.passed ? (
              <CheckCircle2 aria-hidden className="h-5 w-5 text-aqua-300" />
            ) : (
              <XCircle aria-hidden className="h-5 w-5 text-gold-300" />
            )}
            <p className="font-display text-lg font-bold text-fog-100">
              {result.passed ? "Tepat sekali!" : "Belum tepat — coba lagi!"}
            </p>
            {result.passed ? (
              <span className={`chip ml-auto ${result.xpAwarded > 0 ? "chip-gold" : ""}`}>{xpNote(result)}</span>
            ) : (
              <span className="chip ml-auto">Percobaan tetap dicatat · tanpa XP</span>
            )}
          </div>
          {result.feedback ? <p className="mt-2 text-sm leading-relaxed text-fog-200">{result.feedback}</p> : null}
          {result.optionFeedback ? (
            <p className="mt-2 rounded-lg bg-night-950/50 px-3.5 py-2.5 text-sm leading-relaxed text-fog-200">
              <span className="font-semibold text-gold-200">Tentang pilihanmu: </span>
              {result.optionFeedback}
            </p>
          ) : null}
          {result.explanation && activity.kind !== "code-test" && activity.kind !== "code-run" ? (
            <div className="mt-3 rounded-lg bg-night-950/50 px-3.5 py-3 text-sm leading-relaxed text-fog-200">
              <p className="font-semibold text-aqua-200">Penjelasan</p>
              <p className="mt-1 whitespace-pre-line">{result.explanation}</p>
            </div>
          ) : null}
          {result.sampleAnswer ? (
            <details className="mt-3 rounded-lg border border-night-600 bg-night-950/50 px-3.5 py-3 text-sm text-fog-200">
              <summary className="cursor-pointer font-semibold text-aqua-200">Bandingkan dengan contoh jawaban</summary>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{result.sampleAnswer}</p>
            </details>
          ) : null}
          {result.review ? (
            <p className="mt-3 text-xs text-fog-300">
              Review berikutnya: <strong className="text-aqua-200">{result.review.intervalDays} hari lagi</strong>.
            </p>
          ) : null}
        </div>
      ) : null}

      {solution ? (
        <div className="mt-4 rounded-xl border border-gold-400/45 bg-night-950/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-sm font-semibold text-gold-100">
              <Eye aria-hidden className="h-4 w-4" /> Solusi contoh
            </p>
            <button type="button" onClick={() => setSolution(null)} className="btn btn-ghost btn-sm" aria-label="Tutup solusi contoh">
              <X aria-hidden className="h-4 w-4" />
            </button>
          </div>
          <pre className="code-block mt-2.5 whitespace-pre-wrap text-xs sm:text-sm" tabIndex={0}>
            <code>{solution.text}</code>
          </pre>
          {solution.xpForfeited ? (
            <p className="mt-2.5 text-xs leading-relaxed text-gold-200">
              XP aktivitas ini hangus karena solusi dibuka sebelum kamu menyelesaikannya. Pelajaran ini tetap bisa kamu tuntaskan dan XP dari aktivitas lain tidak terpengaruh.
            </p>
          ) : null}
        </div>
      ) : null}

      {completed && !result ? (
        <p className="mt-4 rounded-xl border border-aqua-500/30 bg-aqua-500/5 px-3.5 py-3 text-sm text-aqua-100">
          Kamu sudah pernah menuntaskan aktivitas ini. Mengulanginya tetap boleh, tetapi tidak memberi XP tambahan.
        </p>
      ) : null}

      {revealedInitially && !solution && activity.stage !== "precheck" && activity.xp > 0 ? (
        <p className="mt-4 rounded-xl border border-gold-400/35 bg-gold-400/5 px-3.5 py-3 text-sm text-gold-100">
          Kamu pernah membuka solusi contoh untuk aktivitas ini, jadi XP aktivitas ini sudah hangus.
        </p>
      ) : null}

      <footer className="mt-5 flex flex-wrap items-center gap-2 border-t border-night-700/70 pt-4">
        {hints.length > 0 && hintsShown < hints.length ? (
          <button type="button" onClick={() => setHintsShown((n) => n + 1)} className="btn btn-outline btn-sm">
            <Lightbulb aria-hidden className="h-4 w-4 text-gold-300" />
            Buka petunjuk ({hintsShown + 1}/{hints.length})
          </button>
        ) : null}
        <button type="button" onClick={() => onAskMentor(activity.id, hintsShown)} className="btn btn-ghost btn-sm">
          <Bot aria-hidden className="h-4 w-4" /> Tanya AI Mentor
        </button>
        {!solution ? (
          <div className="ml-auto">
            {!solution && !confirmingSolution ? (
              <button
                type="button"
                onClick={() => (isDone || activity.stage === "precheck" || activity.xp === 0 ? void revealSolution() : setConfirmingSolution(true))}
                disabled={revealingSolution}
                className="btn btn-ghost btn-sm text-fog-400"
              >
                <Eye aria-hidden className="h-4 w-4" /> {revealingSolution ? "Membuka..." : "Lihat solusi contoh"}
              </button>
            ) : null}
            {confirmingSolution ? (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gold-400/45 bg-gold-400/10 px-3 py-2.5 text-xs text-gold-100">
                <span>Membuka solusi sebelum selesai menghanguskan +{activity.xp} XP aktivitas ini. Lanjut?</span>
                <button type="button" onClick={() => void revealSolution()} disabled={revealingSolution} className="btn btn-gold btn-sm">
                  Ya, buka solusi
                </button>
                <button type="button" onClick={() => setConfirmingSolution(false)} className="btn btn-ghost btn-sm">
                  Batal
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </footer>

      {hintsShown > 0 && hints.length > 0 ? (
        <div className="mt-4 space-y-2" aria-label="Petunjuk bertingkat">
          {hints.slice(0, hintsShown).map((hint, i) => (
            <div key={i} className="flex items-start gap-2.5 rounded-xl border border-gold-400/30 bg-gold-400/5 px-3.5 py-2.5 text-sm text-fog-200">
              <Lightbulb aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
              <p className="leading-relaxed">
                <span className="font-semibold text-gold-200">Petunjuk {i + 1}: </span>
                {hint}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  );
}

/* ------------------------------- Pilihan ganda & prediksi ------------------------------- */

function ChoiceActivity({
  activity,
  result,
  submitting,
  locked,
  onSubmit,
}: {
  activity: Extract<PublicActivity, { kind: "quiz" | "prediction" }>;
  result: SubmitResult | null;
  submitting: boolean;
  locked: boolean;
  onSubmit: (choice: number, reason?: string) => Promise<SubmitResult | null>;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const needsReason = activity.kind === "prediction" && activity.requireReason;
  const reasonTooShort = needsReason && reason.trim().length < 10;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (selected === null || locked || submitting) return;
        void onSubmit(selected, activity.kind === "prediction" ? reason.trim() : undefined);
      }}
    >
      {activity.kind === "prediction" ? (
        <pre className="code-block mb-4 text-sm" tabIndex={0} aria-label="Kode yang harus diprediksi">
          <code>{activity.code}</code>
        </pre>
      ) : null}

      <fieldset disabled={locked || submitting}>
        <legend className="text-sm font-semibold text-fog-200">
          {activity.kind === "prediction" ? "Apa yang terjadi saat kode ini dijalankan?" : "Pilih satu jawaban yang paling tepat."}
        </legend>
        <div className="mt-2.5 space-y-2">
          {activity.options.map((option, i) => {
            const active = selected === i;
            const isWrongChoice = result && !result.passed && active;
            return (
              <label
                key={i}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                  active
                    ? isWrongChoice
                      ? "border-gold-400/70 bg-gold-400/10 text-fog-100"
                      : "border-aqua-400 bg-aqua-500/10 text-fog-100"
                    : "border-night-600 bg-night-950/40 text-fog-200 hover:border-night-500"
                } ${locked ? "cursor-default opacity-95" : ""}`}
              >
                <input
                  type="radio"
                  name={`choice-${activity.id}`}
                  value={i}
                  checked={active}
                  onChange={() => setSelected(i)}
                  className="mt-0.5 h-4 w-4 accent-[var(--color-aqua-400)]"
                  required
                />
                <span className="font-mono text-xs leading-5 text-fog-400">{String.fromCharCode(65 + i)}.</span>
                <span className="min-w-0 flex-1 whitespace-pre-wrap leading-relaxed">{option}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {activity.kind === "prediction" && !locked ? (
        <div className="mt-4">
          <label htmlFor={`reason-${activity.id}`} className="text-sm font-semibold text-fog-200">
            Alasan prediksimu {activity.requireReason ? <span className="text-gold-300">(wajib, minimal 10 karakter)</span> : <span className="font-normal text-fog-400">(opsional)</span>}
          </label>
          <textarea
            id={`reason-${activity.id}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={submitting}
            rows={3}
            maxLength={2000}
            className="code-textarea mt-1.5 min-h-0 font-sans"
            placeholder="Aku memprediksi ... karena ..."
          />
          <p className="mt-1 text-xs text-fog-400">
            Prediksi tanpa alasan tidak dihitung sebagai bukti. Menuliskan alasan membantu otak menemukan celah pemahaman.
          </p>
        </div>
      ) : null}

      {!locked ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={submitting || selected === null || reasonTooShort} className="btn btn-primary">
            <Send aria-hidden className="h-4 w-4" />
            {submitting ? "Memeriksa di server..." : result && !result.passed ? "Periksa lagi" : "Kunci jawaban"}
          </button>
          {selected === null ? <span className="text-xs text-fog-400">Pilih salah satu opsi terlebih dahulu.</span> : null}
          {selected !== null && reasonTooShort ? (
            <span className="text-xs text-gold-300">Tulis alasan minimal 10 karakter.</span>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}

/* ------------------------------------ Susun blok ------------------------------------ */

function ParsonsActivity({
  activity,
  result,
  submitting,
  locked,
  onSubmit,
}: {
  activity: Extract<PublicActivity, { kind: "parsons" }>;
  result: SubmitResult | null;
  submitting: boolean;
  locked: boolean;
  onSubmit: (order: number[]) => Promise<SubmitResult | null>;
}) {
  const [placed, setPlaced] = useState<number[]>([]);
  const available = activity.blocks.filter((b) => !placed.includes(b.index));
  const allPlaced = placed.length === activity.blocks.length;
  const blockText = (index: number) => activity.blocks.find((b) => b.index === index)?.text ?? "";

  function add(index: number) {
    if (locked) return;
    setPlaced((prev) => [...prev, index]);
  }
  function move(position: number, delta: -1 | 1) {
    setPlaced((prev) => {
      const target = position + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[position], next[target]] = [next[target], next[position]];
      return next;
    });
  }
  function remove(position: number) {
    setPlaced((prev) => prev.filter((_, i) => i !== position));
  }

  return (
    <div>
      <p className="text-sm font-semibold text-fog-200">Susun blok menjadi urutan yang benar.</p>
      <div className="mt-3 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-night-600 bg-night-950/50 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-fog-400">Susunan jawabanmu</p>
          {placed.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-night-600 px-3 py-4 text-center text-xs text-fog-400">
              Belum ada blok. Tambahkan blok dari bank di sebelah.
            </p>
          ) : (
            <ol className="mt-2.5 space-y-2">
              {placed.map((index, position) => (
                <li key={index} className="flex items-start gap-2 rounded-lg border border-aqua-500/35 bg-aqua-500/5 p-2">
                  <span className="mt-1.5 w-5 shrink-0 text-right font-mono text-[0.7rem] text-aqua-300">{position + 1}.</span>
                  <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[0.82rem] leading-relaxed text-fog-100">
                    <code>{blockText(index)}</code>
                  </pre>
                  {!locked ? (
                    <span className="flex shrink-0 flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => move(position, -1)}
                        disabled={position === 0}
                        aria-label={`Naikkan blok ke posisi ${position}`}
                        className="rounded-md border border-night-600 bg-night-900 p-1 text-fog-300 hover:border-aqua-400 hover:text-aqua-200 disabled:opacity-30"
                      >
                        <ArrowUp aria-hidden className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(position, 1)}
                        disabled={position === placed.length - 1}
                        aria-label={`Turunkan blok ke posisi ${position + 2}`}
                        className="rounded-md border border-night-600 bg-night-900 p-1 text-fog-300 hover:border-aqua-400 hover:text-aqua-200 disabled:opacity-30"
                      >
                        <ArrowDown aria-hidden className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(position)}
                        aria-label={`Kembalikan blok ke bank`}
                        className="rounded-md border border-night-600 bg-night-900 p-1 text-fog-300 hover:border-rose-400 hover:text-rose-200"
                      >
                        <X aria-hidden className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="rounded-xl border border-night-600 bg-night-950/50 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-fog-400">Bank blok</p>
          {available.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-night-600 px-3 py-4 text-center text-xs text-fog-400">
              Semua blok sudah dipakai. Periksa urutannya, lalu kumpulkan.
            </p>
          ) : (
            <ul className="mt-2.5 space-y-2">
              {available.map((block) => (
                <li key={block.index}>
                  <button
                    type="button"
                    onClick={() => add(block.index)}
                    disabled={locked}
                    className="flex w-full items-start gap-2 rounded-lg border border-night-600 bg-night-900/70 p-2 text-left transition hover:border-aqua-400/70 hover:bg-night-800 disabled:cursor-default"
                  >
                    <span className="mt-0.5 shrink-0 rounded bg-aqua-500/15 px-1.5 py-0.5 text-[0.65rem] font-bold text-aqua-200">+ Tambah</span>
                    <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[0.82rem] leading-relaxed text-fog-200">
                      <code>{block.text}</code>
                    </pre>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {!locked ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onSubmit(placed)}
            disabled={submitting || !allPlaced}
            className="btn btn-primary"
          >
            <Send aria-hidden className="h-4 w-4" />
            {submitting ? "Memeriksa di server..." : result && !result.passed ? "Periksa lagi" : "Kumpulkan susunan"}
          </button>
          <button type="button" onClick={() => setPlaced([])} disabled={submitting || placed.length === 0} className="btn btn-ghost btn-sm">
            <RotateCcw aria-hidden className="h-4 w-4" /> Kosongkan
          </button>
          {!allPlaced ? <span className="text-xs text-fog-400">Semua blok harus dipakai tepat satu kali.</span> : null}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------ Jelaskan ------------------------------------ */

function ExplainActivity({
  activity,
  result,
  submitting,
  locked,
  onSubmit,
}: {
  activity: Extract<PublicActivity, { kind: "explain" }>;
  result: SubmitResult | null;
  submitting: boolean;
  locked: boolean;
  onSubmit: (text: string) => Promise<SubmitResult | null>;
}) {
  const [text, setText] = useState("");
  const length = text.trim().length;
  const short = length < activity.minLength;
  const passed = Boolean(result?.passed);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (locked || submitting) return;
        void onSubmit(text);
      }}
    >
      <div className="rounded-xl border border-night-700 bg-night-950/40 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-fog-100">
          <ListChecks aria-hidden className="h-4 w-4 text-aqua-300" /> Pastikan penjelasanmu memuat
        </p>
        <ul className="mt-2 space-y-1.5 text-sm text-fog-300">
          {activity.checklist.map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <label htmlFor={`explain-${activity.id}`} className="mt-4 block text-sm font-semibold text-fog-200">
        Jawabanmu (gunakan kata-katamu sendiri)
      </label>
      <textarea
        id={`explain-${activity.id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={locked || submitting}
        rows={7}
        maxLength={6000}
        placeholder={activity.placeholder ?? "Tulis penjelasanmu di sini..."}
        className="code-textarea mt-1.5 min-h-0 font-sans"
      />
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className={short ? "text-fog-400" : "text-aqua-300"}>
          {length} / {activity.minLength} karakter minimum
        </span>
        <span className="text-fog-400">
          <CircleHelp aria-hidden className="mr-1 inline h-3.5 w-3.5" />
          Dinilai dari kelengkapan panjang dan dicatat sebagai bukti; bandingkan dengan contoh jawaban setelah mengumpulkan.
        </span>
      </div>

      {!passed ? (
        <div className="mt-4">
          <button type="submit" disabled={submitting || short || locked} className="btn btn-primary">
            <Send aria-hidden className="h-4 w-4" />
            {submitting ? "Menyimpan..." : "Kumpulkan penjelasan"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
