"use client";

import { useState } from "react";
import { CheckCircle2, CircleAlert, ListChecks, Play, RotateCcw, ShieldCheck, XCircle } from "lucide-react";
import type { PublicActivity } from "@/content/public";
import type { SubmitResult } from "@/lib/grading";
import type { CheckResult, RunCaseResult } from "@/lib/runner";
import { CodeEditor } from "./CodeEditor";
import { DiagnosticsList } from "./DiagnosticsList";

type CodeActivity = Extract<PublicActivity, { kind: "code-test" | "code-run" }>;

export function CodeLab({
  activity,
  result,
  submitting,
  onSubmit,
}: {
  activity: CodeActivity;
  result: SubmitResult | null;
  submitting: boolean;
  onSubmit: (source: string) => void;
}) {
  const [source, setSource] = useState(activity.starterCode);
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);

  const runnerMessage = result?.message ?? check?.message;

  async function handleCheck() {
    setChecking(true);
    setCheckError(null);
    setCheck(null);
    try {
      const res = await fetch("/api/runner", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ source, mode: activity.kind === "code-test" ? "lib" : "bin" }),
      });
      const json = (await res.json()) as { ok: true; result: CheckResult } | { ok: false; error: string };
      if (!json.ok) {
        setCheckError(json.error);
        return;
      }
      setCheck(json.result);
    } catch {
      setCheckError("Tidak dapat terhubung ke server untuk memeriksa kompilasi.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="space-y-4">
      {activity.kind === "code-test" ? (
        <div className="rounded-xl border border-night-700 bg-night-950/40 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-fog-100">
            <ListChecks aria-hidden className="h-4 w-4 text-aqua-300" /> Perilaku yang diuji (contoh publik)
          </h4>
          <ul className="mt-2 space-y-1.5 text-sm text-fog-300">
            {(activity.publicExamples ?? []).map((example, i) => (
              <li key={i} className="flex items-start gap-2">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua-400" />
                <span className="leading-relaxed">{example}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-fog-400">
            Selain contoh di atas, ada kasus tersembunyi yang dijalankan di server saat kamu mengumpulkan. Kasus tersembunyi tidak pernah dikirim ke browser.
          </p>
        </div>
      ) : activity.kind === "code-run" ? (
        <div className="rounded-xl border border-night-700 bg-night-950/40 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-fog-100">
            <ListChecks aria-hidden className="h-4 w-4 text-aqua-300" /> Contoh masukan dan keluaran
          </h4>
          <div className="mt-2 space-y-2">
            {(activity.examples ?? []).map((example) => (
              <details key={example.name} className="rounded-lg border border-night-700 bg-night-900/60 px-3 py-2">
                <summary className="cursor-pointer text-sm font-medium text-fog-200">{example.name}</summary>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-fog-400">Masukan (stdin)</p>
                    <pre className="code-block mt-1 text-xs">{example.stdin || "(kosong)"}</pre>
                  </div>
                  <div>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-fog-400">Keluaran yang diharapkan</p>
                    <pre className="code-block mt-1 text-xs">{example.expectedStdout}</pre>
                  </div>
                </div>
              </details>
            ))}
          </div>
          <p className="mt-2 text-xs text-fog-400">
            Program dijalankan berulang untuk setiap kasus dengan stdin berbeda, termasuk kasus tersembunyi yang hanya dinilai di server.
          </p>
        </div>
      ) : null}

      <CodeEditor value={source} onChange={setSource} label={`Kode Rust untuk aktivitas ${activity.title}`} />

      <div className="flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={handleCheck} disabled={checking || submitting || source.trim().length === 0} className="btn btn-outline btn-sm">
          <ShieldCheck aria-hidden className="h-4 w-4" />
          {checking ? "Memeriksa kompilasi..." : "Periksa kompilasi"}
        </button>
        <button type="button" onClick={() => onSubmit(source)} disabled={submitting || source.trim().length === 0} className="btn btn-primary btn-sm">
          <Play aria-hidden className="h-4 w-4" />
          {submitting ? "Menjalankan di server..." : activity.kind === "code-test" ? "Kumpulkan & jalankan tes" : "Jalankan & kumpulkan"}
        </button>
        <button
          type="button"
          onClick={() => {
            setSource(activity.starterCode);
            setCheck(null);
            setCheckError(null);
          }}
          disabled={submitting || source === activity.starterCode}
          className="btn btn-ghost btn-sm ml-auto"
        >
          <RotateCcw aria-hidden className="h-4 w-4" /> Kembalikan kode awal
        </button>
      </div>
      <p className="text-xs text-fog-400">
        &ldquo;Periksa kompilasi&rdquo; hanya mengompilasi kode tanpa menjalankannya dan tidak menilai aktivitas.
      </p>

      {checkError ? (
        <p role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/50 bg-rose-500/10 px-3.5 py-3 text-sm text-rose-100">
          <CircleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> {checkError}
        </p>
      ) : null}

      {check && !check.success ? (
        <div role="status" className="rounded-xl border border-rose-400/40 bg-rose-500/5 p-3.5">
          <p className="flex items-center gap-2 text-sm font-semibold text-rose-100">
            <CircleAlert aria-hidden className="h-4 w-4" /> Kompilasi belum berhasil
          </p>
          <DiagnosticsList diagnostics={check.diagnostics} />
          {check.message ? <p className="mt-2 text-sm text-fog-200">{check.message}</p> : null}
        </div>
      ) : null}
      {check && check.success ? (
        <p role="status" className="flex items-center gap-2 rounded-xl border border-aqua-400/40 bg-aqua-500/10 px-3.5 py-3 text-sm font-semibold text-aqua-100">
          <CheckCircle2 aria-hidden className="h-4 w-4" /> Kompilasi berhasil! Kode dapat dikompilasi dengan rustc Edition 2024.
        </p>
      ) : null}

      {result?.diagnostics && result.diagnostics.length > 0 ? (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/5 p-3.5">
          <p className="text-sm font-semibold text-rose-100">Diagnostik dari percobaan terakhirmu</p>
          <DiagnosticsList diagnostics={result.diagnostics} />
        </div>
      ) : null}

      {runnerMessage && !(result?.diagnostics && result.diagnostics.length > 0) ? (
        <p className="rounded-xl border border-gold-400/40 bg-gold-400/10 px-3.5 py-3 text-sm text-gold-100">{runnerMessage}</p>
      ) : null}

      {result?.tests ? (
        <div
          role="status"
          className={`rounded-xl border p-4 ${
            result.passed ? "border-aqua-400/45 bg-aqua-500/10" : "border-rose-400/45 bg-rose-500/10"
          }`}
        >
          <p className="flex items-center gap-2 text-sm font-semibold text-fog-100">
            {result.passed ? (
              <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-300" />
            ) : (
              <XCircle aria-hidden className="h-4 w-4 text-rose-300" />
            )}
            {result.tests.passed} dari {result.tests.total} tes lulus
          </p>
          {result.tests.failedCases.length > 0 ? (
            <p className="mt-1.5 text-sm text-fog-300">
              Kasus tersembunyi yang belum lulus:{" "}
              <span className="font-mono text-xs text-rose-200">
                {result.tests.failedCases.map((n) => `#${n}`).join(", ")}
              </span>
            </p>
          ) : null}
          <p className="mt-1.5 text-xs text-fog-400">Isi tes tersembunyi tidak ditampilkan. Fokus pada perilaku yang dijelaskan di contoh publik.</p>
        </div>
      ) : null}

      {result?.runCases && result.runCases.length > 0 ? <RunCasesResult cases={result.runCases} passed={result.passed} /> : null}
    </div>
  );
}

function RunCasesResult({ cases, passed }: { cases: RunCaseResult[]; passed: boolean }) {
  return (
    <div role="status" className={`rounded-xl border p-4 ${passed ? "border-aqua-400/45 bg-aqua-500/10" : "border-rose-400/45 bg-rose-500/10"}`}>
      <p className="flex items-center gap-2 text-sm font-semibold text-fog-100">
        {passed ? <CheckCircle2 aria-hidden className="h-4 w-4 text-aqua-300" /> : <XCircle aria-hidden className="h-4 w-4 text-rose-300" />}
        {cases.filter((c) => c.passed).length} dari {cases.length} kasus keluaran sesuai
      </p>
      <ul className="mt-3 space-y-2.5">
        {cases.map((c, i) => (
          <li key={`${c.name}-${i}`} className="rounded-lg border border-night-700 bg-night-950/60 px-3.5 py-3 text-sm">
            <p className="flex items-center gap-2 font-semibold text-fog-100">
              {c.passed ? (
                <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0 text-aqua-300" />
              ) : (
                <XCircle aria-hidden className="h-4 w-4 shrink-0 text-rose-300" />
              )}
              {c.name}
              {c.hidden ? <span className="chip ml-auto text-[0.65rem]">kasus tersembunyi</span> : null}
            </p>
            {!c.passed && c.error ? <p className="mt-1.5 text-xs text-rose-200">{c.error}</p> : null}
            {!c.hidden && !c.passed ? (
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-fog-400">Diharapkan</p>
                  <pre className="code-block mt-1 text-xs">{c.expected || "(kosong)"}</pre>
                </div>
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-fog-400">Keluaran programmu</p>
                  <pre className="code-block mt-1 text-xs">{c.actual || "(kosong)"}</pre>
                </div>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
