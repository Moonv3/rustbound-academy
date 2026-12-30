"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Box, CircleAlert, CircleCheck, Cpu, RotateCcw } from "lucide-react";
import { OWNERSHIP_LAB, type LabTokenState } from "@/content/data/ownershipLab";

const TOKEN_STYLE: Record<LabTokenState, { label: string; className: string; dot: string }> = {
  owner: { label: "pemilik", className: "border-aqua-400/60 bg-aqua-500/10 text-aqua-100", dot: "bg-aqua-400" },
  moved: { label: "tidak valid", className: "border-night-500 bg-night-900 text-fog-400 line-through decoration-rose-400/70", dot: "bg-night-500" },
  borrowed: { label: "pinjaman &T", className: "border-sky-400/50 bg-sky-500/10 text-sky-100", dot: "bg-sky-400" },
  "borrowed-mut": { label: "pinjaman &mut T", className: "border-gold-400/50 bg-gold-400/10 text-gold-100", dot: "bg-gold-400" },
  copy: { label: "salinan Copy", className: "border-violet-400/50 bg-violet-500/10 text-violet-100", dot: "bg-violet-400" },
  invalid: { label: "ditolak compiler", className: "border-rose-400/60 bg-rose-500/10 text-rose-100", dot: "bg-rose-400" },
};

export function OwnershipLabSim() {
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const scenario = OWNERSHIP_LAB[scenarioIndex];
  const step = scenario.steps[stepIndex];
  const atStart = stepIndex === 0;
  const atEnd = stepIndex === scenario.steps.length - 1;

  function selectScenario(i: number) {
    setScenarioIndex(i);
    setStepIndex(0);
  }

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Skenario lab ownership" className="flex flex-wrap gap-2">
        {OWNERSHIP_LAB.map((s, i) => {
          const active = i === scenarioIndex;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectScenario(i)}
              className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                active
                  ? "border-aqua-400 bg-aqua-500/15 text-aqua-100"
                  : "border-night-600 bg-night-950/50 text-fog-300 hover:border-night-500 hover:text-fog-100"
              }`}
            >
              {s.title.split(" · ")[0]}
            </button>
          );
        })}
      </div>

      <div className="card p-5 sm:p-6">
        <h3 className="font-display text-xl font-bold text-fog-100">{scenario.title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-fog-300">{scenario.intro}</p>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-fog-400">Kode yang dieksekusi</p>
            <ol className="mt-2 space-y-1.5">
              {scenario.steps.slice(0, stepIndex + 1).map((s, i) => {
                const current = i === stepIndex;
                return (
                  <li
                    key={i}
                    className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 font-mono text-[0.82rem] leading-relaxed transition ${
                      current
                        ? s.verdict === "error"
                          ? "border-rose-400/60 bg-rose-500/10 text-rose-50"
                          : "border-aqua-400/60 bg-aqua-500/10 text-fog-100"
                        : "border-transparent bg-night-950/40 text-fog-400"
                    }`}
                    aria-current={current ? "step" : undefined}
                  >
                    <span className="w-4 shrink-0 select-none text-right text-[0.7rem] text-fog-400 opacity-70">{i + 1}</span>
                    <code className="min-w-0 flex-1 whitespace-pre-wrap break-words">{s.code}</code>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                disabled={atStart}
                className="btn btn-outline btn-sm"
              >
                <ArrowLeft aria-hidden className="h-4 w-4" /> Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(scenario.steps.length - 1, i + 1))}
                disabled={atEnd}
                className="btn btn-primary btn-sm"
              >
                Langkah berikutnya <ArrowRight aria-hidden className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStepIndex(0)}
                disabled={atStart}
                className="btn btn-ghost btn-sm"
              >
                <RotateCcw aria-hidden className="h-4 w-4" /> Ulangi
              </button>
              <span className="ml-auto font-mono text-xs text-fog-400">
                Langkah {stepIndex + 1} / {scenario.steps.length}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fog-400">
                <Cpu aria-hidden className="h-3.5 w-3.5" /> Variabel di stack
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {step.tokens.map((token) => {
                  const style = TOKEN_STYLE[token.state];
                  return (
                    <div key={token.name} className={`rounded-xl border px-3 py-2.5 ${style.className}`}>
                      <div className="flex items-center gap-2">
                        <span aria-hidden className={`h-2 w-2 rounded-full ${style.dot}`} />
                        <span className="font-mono text-sm font-bold">{token.name}</span>
                        <span className="ml-auto text-[0.65rem] font-semibold uppercase tracking-wide opacity-80">{style.label}</span>
                      </div>
                      <p className="mt-1 font-mono text-xs leading-relaxed opacity-90">{token.role}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-fog-400">
                <Box aria-hidden className="h-3.5 w-3.5" /> Heap (data milik String)
              </p>
              {step.heap.length === 0 ? (
                <p className="mt-2 rounded-xl border border-dashed border-night-600 px-3.5 py-3 text-xs text-fog-400">
                  Tidak ada data di heap — nilai kecil seperti i32 disimpan langsung di stack.
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {step.heap.map((item) => (
                    <li key={item} className="rounded-lg border border-gold-400/30 bg-gold-400/5 px-3 py-2 font-mono text-xs text-gold-100">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div
          role="status"
          className={`mt-5 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
            step.verdict === "error"
              ? "border-rose-400/55 bg-rose-500/10 text-rose-50"
              : "border-aqua-400/45 bg-aqua-500/10 text-fog-100"
          }`}
        >
          <p className="flex items-center gap-2 font-semibold">
            {step.verdict === "error" ? (
              <>
                <CircleAlert aria-hidden className="h-4 w-4 text-rose-300" /> Ditolak borrow checker
              </>
            ) : (
              <>
                <CircleCheck aria-hidden className="h-4 w-4 text-aqua-300" /> Kode sah
              </>
            )}
          </p>
          {step.error ? <p className="mt-1.5 font-mono text-xs text-rose-200">{step.error}</p> : null}
          <p className="mt-1.5 text-fog-200">{step.note}</p>
        </div>

        {atEnd ? (
          <p className="mt-4 rounded-xl border border-gold-400/40 bg-gold-400/10 px-4 py-3 text-sm leading-relaxed text-gold-100">
            <span className="font-semibold">Inti skenario: </span>
            {scenario.takeaway}
          </p>
        ) : null}
      </div>
    </div>
  );
}
