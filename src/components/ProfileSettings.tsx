"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, LogOut, Minus, Plus, Sparkles, Type } from "lucide-react";
import type { LearnerPrefs } from "@/lib/db/schema";

function applyPrefsToDocument(prefs: LearnerPrefs) {
  const root = document.documentElement;
  root.dataset.fontScale = prefs.fontScale;
  root.dataset.reducedMotion = prefs.reducedMotion ? "true" : "false";
}

export function ProfileSettings({ prefs: initialPrefs }: { prefs: LearnerPrefs }) {
  const router = useRouter();
  const [prefs, setPrefs] = useState(initialPrefs);
  const [savedCount, setSavedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [, startTransition] = useTransition();

  async function update(patch: Partial<LearnerPrefs>) {
    const previous = prefs;
    const next = { ...prefs, ...patch };
    setPrefs(next);
    applyPrefsToDocument(next);
    setError(null);
    try {
      const res = await fetch("/api/prefs", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = (await res.json()) as { ok: boolean; prefs?: LearnerPrefs; error?: string };
      if (!json.ok || !json.prefs) throw new Error(json.error ?? "Gagal menyimpan preferensi.");
      setPrefs(json.prefs);
      applyPrefsToDocument(json.prefs);
      setSavedCount((n) => n + 1);
      startTransition(() => router.refresh());
    } catch (e) {
      setPrefs(previous);
      applyPrefsToDocument(previous);
      setError(e instanceof Error ? e.message : "Gagal menyimpan preferensi.");
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* tetap arahkan */
    }
    router.push("/");
    router.refresh();
  }

  return (
    <section className="card p-6" aria-labelledby="preferensi-heading">
      <div className="flex items-center justify-between gap-3">
        <h2 id="preferensi-heading" className="flex items-center gap-2 font-display text-xl font-bold text-fog-100">
          <Sparkles aria-hidden className="h-5 w-5 text-aqua-300" /> Kenyamanan belajar
        </h2>
        <span aria-live="polite" className="text-xs text-aqua-300">
          {savedCount > 0 ? (
            <span className="inline-flex items-center gap-1">
              <Check aria-hidden className="h-3.5 w-3.5" /> Tersimpan
            </span>
          ) : null}
        </span>
      </div>
      <p className="mt-1 text-xs text-fog-400">Preferensi tersimpan di akunmu dan langsung diterapkan.</p>

      <div className="mt-5 space-y-5">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-fog-100" id="font-scale-label">
            <Type aria-hidden className="h-4 w-4 text-fog-400" /> Ukuran teks
          </p>
          <p className="mt-0.5 text-xs text-fog-400">Perbesar teks seluruh akademi tanpa merusak tata letak.</p>
          <div role="group" aria-labelledby="font-scale-label" className="mt-2.5 inline-flex rounded-xl border border-night-600 bg-night-950/60 p-1">
            {(
              [
                { value: "normal", label: "Normal", icon: Minus },
                { value: "besar", label: "Besar", icon: Plus },
              ] as const
            ).map((opt) => {
              const active = prefs.fontScale === opt.value;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ fontScale: opt.value })}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                    active ? "bg-aqua-500/20 text-aqua-100 shadow-[inset_0_0_0_1px_var(--color-aqua-400)]" : "text-fog-300 hover:text-fog-100"
                  }`}
                >
                  <Icon aria-hidden className="h-3.5 w-3.5" /> {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <PrefToggle
          id="pref-reduced-motion"
          label="Kurangi animasi"
          description="Matikan transisi dan animasi dekoratif. Penghormatan terhadap prefers-reduced-motion sistem tetap berlaku."
          checked={prefs.reducedMotion}
          onChange={(v) => update({ reducedMotion: v })}
        />

        <PrefToggle
          id="pref-focus-mode"
          label="Mode fokus"
          description="Sembunyikan sidebar navigasi saat belajar agar perhatianmu tertuju pada materi dan tugas."
          checked={prefs.focusMode}
          onChange={(v) => update({ focusMode: v })}
        />

        <PrefToggle
          id="pref-show-transcripts"
          label="Tampilkan transkrip panel cerita"
          description="Tampilkan dialog panel komik sebagai teks transkrip di bawah setiap panel. Sangat membantu pembaca layar dan pencari kata kunci."
          checked={prefs.showTranscripts}
          onChange={(v) => update({ showTranscripts: v })}
          icon={prefs.showTranscripts ? Eye : EyeOff}
        />
      </div>

      {error ? (
        <p role="alert" className="mt-4 rounded-xl border border-ember-400/50 bg-ember-500/10 px-3.5 py-2.5 text-sm text-ember-200">
          {error}
        </p>
      ) : null}

      <div className="mt-6 border-t border-night-700/70 pt-5">
        <button type="button" onClick={handleLogout} disabled={loggingOut} className="btn btn-outline btn-sm">
          <LogOut aria-hidden className="h-4 w-4" /> {loggingOut ? "Keluar..." : "Keluar dari akademi"}
        </button>
      </div>
    </section>
  );
}

function PrefToggle({
  id,
  label,
  description,
  checked,
  onChange,
  icon: Icon,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  icon?: typeof Eye;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-night-700 bg-night-950/40 px-4 py-3.5">
      <div className="min-w-0">
        <label htmlFor={id} className="flex items-center gap-1.5 text-sm font-semibold text-fog-100">
          {Icon ? <Icon aria-hidden className="h-4 w-4 text-fog-400" /> : null}
          {label}
        </label>
        <p className="mt-0.5 text-xs leading-relaxed text-fog-400">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition ${
          checked ? "border-aqua-300 bg-aqua-500/80" : "border-night-500 bg-night-800"
        }`}
      >
        <span
          aria-hidden
          className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all ${
            checked ? "left-[1.4rem]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}
