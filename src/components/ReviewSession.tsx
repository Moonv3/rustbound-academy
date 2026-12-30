"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { SubmitResult } from "@/lib/grading";

export type ReviewSessionItem = {
  scheduleId: string;
  activityId: string;
  label: string;
  lessonTitle: string;
  intervalDays: number;
  xp: number;
  kind: "quiz" | "prediction";
  prompt: string;
  options: string[];
  code: string | null;
  requireReason: boolean;
};

type Outcome = {
  item: ReviewSessionItem;
  result: SubmitResult;
};

export function ReviewSession({ items }: { items: ReviewSessionItem[] }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [finished, setFinished] = useState(false);

  const item = items[index];
  const totalXp = outcomes.reduce((sum, o) => sum + o.result.xpAwarded, 0);

  async function submit() {
    if (selected === null || !item) return;
    if (item.kind === "prediction" && item.requireReason && reason.trim().length < 10) {
      setError("Tuliskan alasanmu minimal 10 karakter sebelum menjawab.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/activities/${encodeURIComponent(item.activityId)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          choice: selected,
          ...(item.kind === "prediction" ? { reason: reason.trim() } : {}),
        }),
      });
      const json = (await res.json()) as SubmitResult | { ok: false; error: string };
      if (!json.ok) {
        setError(json.error || "Jawaban gagal dikirim.");
        return;
      }
      setOutcomes((prev) => [...prev, { item, result: json }]);
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  function next() {
    setSelected(null);
    setReason("");
    setError(null);
    if (index + 1 >= items.length) {
      setFinished(true);
      router.refresh();
    } else {
      setIndex(index + 1);
    }
  }

  if (finished) {
    const correct = outcomes.filter((o) => o.result.passed).length;
    return (
      <div className="card space-y-5 p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400/20 text-gold-200">
            <Sparkles aria-hidden className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-xl font-bold text-fog-100">Sesi review selesai!</h3>
            <p className="mt-1 text-sm text-fog-300">
              {correct} dari {outcomes.length} jawaban benar. Kamu mendapatkan{" "}
              <strong className="text-gold-200">+{totalXp} XP</strong> dari review ini.
            </p>
          </div>
        </div>
        <ul className="space-y-2">
          {outcomes.map((o) => (
            <li
              key={o.item.activityId}
              className="flex items-start gap-2.5 rounded-xl border border-night-700 bg-night-950/40 px-3.5 py-3 text-sm"
            >
              {o.result.passed ? (
                <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-aqua-300" />
              ) : (
                <XCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-fog-100">{o.item.label}</p>
                <p className="mt-0.5 text-xs text-fog-400">
                  {o.result.passed
                    ? `Benar · review berikutnya dalam ${o.result.review?.intervalDays ?? 1} hari · +${o.result.xpAwarded} XP`
                    : `Belum tepat · dijadwalkan ulang besok. ${o.result.explanation ?? ""}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            setOutcomes([]);
            setIndex(0);
            setFinished(false);
          }}
          className="btn btn-outline btn-sm"
        >
          <RotateCcw aria-hidden className="h-4 w-4" /> Muat ulang daftar review
        </button>
      </div>
    );
  }

  if (!item) return null;
  const latest = outcomes.find((o) => o.item.activityId === item.activityId);
  const answered = Boolean(latest);

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="chip chip-teal font-mono">
          Kartu {index + 1} / {items.length}
        </span>
        <span className="chip chip-gold">
          <Sparkles aria-hidden className="h-3.5 w-3.5" /> +{item.xp} XP jika benar
        </span>
      </div>

      <div className="mt-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-aqua-300">{item.lessonTitle}</p>
        <h3 className="mt-1 font-display text-xl font-bold text-fog-100">{item.label}</h3>
        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-fog-200">{item.prompt}</p>
      </div>

      {item.code ? (
        <pre className="code-block mt-4 overflow-x-auto text-sm" tabIndex={0} aria-label="Kode yang harus diprediksi">
          <code>{item.code}</code>
        </pre>
      ) : null}

      <fieldset className="mt-5 space-y-2" disabled={answered || submitting}>
        <legend className="sr-only">Pilih jawaban</legend>
        {item.options.map((option, i) => {
          const isSelected = selected === i;
          return (
            <label
              key={i}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                isSelected
                  ? "border-aqua-400 bg-aqua-500/10 text-fog-100"
                  : "border-night-600 bg-night-950/40 text-fog-200 hover:border-night-500"
              }`}
            >
              <input
                type="radio"
                name={`review-${item.activityId}`}
                value={i}
                checked={isSelected}
                onChange={() => {
                  setSelected(i);
                  if (answered) return;
                }}
                className="mt-0.5 h-4 w-4 accent-[var(--color-aqua-400)]"
              />
              <span className="font-mono text-xs text-fog-400">{String.fromCharCode(65 + i)}.</span>
              <span className="min-w-0 flex-1">{option}</span>
            </label>
          );
        })}
      </fieldset>

      {item.kind === "prediction" ? (
        <div className="mt-4">
          <label htmlFor={`review-reason-${item.activityId}`} className="text-sm font-semibold text-fog-200">
            Alasan prediksimu {item.requireReason ? <span className="text-gold-300">(wajib, minimal 10 karakter)</span> : null}
          </label>
          <textarea
            id={`review-reason-${item.activityId}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={answered || submitting}
            rows={3}
            className="code-textarea mt-1.5 font-sans"
            placeholder="Menurutku hasilnya ... karena ..."
          />
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-3 rounded-xl border border-ember-400/50 bg-ember-500/10 px-3.5 py-2.5 text-sm text-ember-200">
          {error}
        </p>
      ) : null}

      {latest ? (
        <div
          role="status"
          className={`mt-4 rounded-xl border px-4 py-3.5 text-sm ${
            latest.result.passed
              ? "border-aqua-400/50 bg-aqua-500/10 text-aqua-100"
              : "border-ember-400/50 bg-ember-500/10 text-ember-100"
          }`}
        >
          <p className="font-semibold">
            {latest.result.passed
              ? `Benar! +${latest.result.xpAwarded} XP · review berikutnya ${latest.result.review?.intervalDays ?? 1} hari lagi.`
              : "Belum tepat. Kartu ini akan muncul lagi besok."}
          </p>
          {latest.result.explanation ? <p className="mt-1.5 leading-relaxed text-fog-200">{latest.result.explanation}</p> : null}
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {!answered ? (
          <button type="button" onClick={submit} disabled={submitting || selected === null} className="btn btn-primary">
            {submitting ? "Memeriksa..." : "Kunci jawaban"}
          </button>
        ) : (
          <button type="button" onClick={next} className="btn btn-gold">
            {index + 1 >= items.length ? "Lihat ringkasan" : "Kartu berikutnya"}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </button>
        )}
        <p className="text-xs text-fog-400">Penilaian dilakukan di server. Jawaban salah tetap dicatat dan dijadwalkan ulang.</p>
      </div>
    </div>
  );
}
