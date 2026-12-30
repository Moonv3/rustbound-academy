import Link from "next/link";
import { BookOpen, Info, Lightbulb, ListChecks, ShieldCheck, Sparkles, Target, TriangleAlert } from "lucide-react";
import { PanelArt } from "@/components/PanelArt";
import type { PublicLesson } from "@/content/public";

/* ------------------------------------ Cerita ------------------------------------ */

export function StoryView({ story, showTranscripts }: { story: PublicLesson["story"]; showTranscripts: boolean }) {
  return (
    <section aria-labelledby="cerita-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Babak cerita</p>
          <h2 id="cerita-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
            {story.arcTitle}
          </h2>
        </div>
        <span className="chip">Baca seperti komik · gulir ke bawah</span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {story.panels.map((panel, index) => (
          <article key={panel.id} className="card overflow-hidden p-2.5 sm:p-3">
            <PanelArt visual={panel.visual} alt={panel.alt} size="md" />
            <div className="px-2 pb-1 pt-4 sm:px-2.5">
              <p className="text-[0.7rem] font-bold uppercase tracking-[0.18em] text-gold-300">
                Panel {index + 1} · {panel.title}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-fog-200">{panel.caption}</p>

              {panel.dialogue.length > 0 ? (
                <ul className="mt-4 space-y-2.5">
                  {panel.dialogue.map((line, i) => (
                    <li key={i} className={`flex ${line.side === "right" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[92%] rounded-2xl border px-3.5 py-2.5 text-sm leading-relaxed ${
                          line.side === "right"
                            ? "rounded-br-sm border-gold-400/35 bg-gold-400/10 text-gold-50"
                            : "rounded-bl-sm border-aqua-400/35 bg-aqua-500/10 text-fog-100"
                        }`}
                      >
                        <p className={`text-[0.7rem] font-bold uppercase tracking-wider ${line.side === "right" ? "text-gold-200" : "text-aqua-200"}`}>
                          {line.speaker}
                        </p>
                        <p className="mt-0.5">&ldquo;{line.text}&rdquo;</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}

              {showTranscripts ? (
                <div className="mt-4 rounded-xl border border-night-700 bg-night-950/60 p-3">
                  <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-fog-400">Transkrip panel</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-fog-300">
                    <span className="font-semibold text-fog-200">Visual: </span>
                    {panel.alt}
                  </p>
                  {panel.dialogue.map((line, i) => (
                    <p key={i} className="mt-1 text-xs leading-relaxed text-fog-300">
                      <span className="font-semibold text-fog-200">{line.speaker}: </span>
                      &ldquo;{line.text}&rdquo;
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------ Tujuan ------------------------------------ */

export function ObjectivesView({
  objectives,
  prerequisites,
  lessonTitles,
  totalActivities,
  estimatedMinutes,
}: {
  objectives: PublicLesson["objectives"];
  prerequisites: string[];
  lessonTitles: Record<string, string>;
  totalActivities: number;
  estimatedMinutes: number;
}) {
  return (
    <section aria-labelledby="tujuan-heading" className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Peta perjalanan</p>
        <h2 id="tujuan-heading" className="mt-1 font-display text-2xl font-bold text-fog-100 sm:text-3xl">
          Tujuan pembelajaran
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
          Setiap tujuan di bawah punya level penguasaan 0–4 yang hanya naik lewat bukti yang tercatat di server. Baca tujuannya dulu, lalu buktikan satu per satu.
        </p>
      </div>

      <ol className="grid gap-3">
        {objectives.map((objective, i) => (
          <li key={objective.id} className="card flex items-start gap-3.5 p-4 sm:p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aqua-500/15 font-mono text-sm font-bold text-aqua-200">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-relaxed text-fog-100 sm:text-[0.95rem]">{objective.text}</p>
              <p className="mt-1 font-mono text-[0.7rem] text-fog-400">{objective.id}</p>
            </div>
            <Target aria-hidden className="mt-1 h-4 w-4 shrink-0 text-aqua-300" />
          </li>
        ))}
      </ol>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-fog-100">
            <Sparkles aria-hidden className="h-4.5 w-4.5 text-gold-300" /> Bagaimana kamu dinilai
          </h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fog-300">
            <li className="flex items-start gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
              XP hanya diberikan untuk bukti: jawaban benar, tes lulus, dan refleksi. Membaca atau menggulir tidak memberi XP.
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
              Percobaan yang salah tetap disimpan sebagai riwayat belajar, tetapi tidak memberi XP.
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
              Membuka solusi contoh sebelum menyelesaikan aktivitas membuat XP aktivitas itu hangus.
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
              Pelajaran dinyatakan tuntas setelah semua mastery check lulus dan refleksi ditulis.
            </li>
          </ul>
        </div>

        <div className="card p-5">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold text-fog-100">
            <BookOpen aria-hidden className="h-4.5 w-4.5 text-aqua-300" /> Perlengkapan pelajaran
          </h3>
          <dl className="mt-3 space-y-2 text-sm text-fog-300">
            <div className="flex justify-between gap-3">
              <dt>Perkiraan waktu</dt>
              <dd className="font-semibold text-fog-100">{estimatedMinutes} menit</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Jumlah aktivitas</dt>
              <dd className="font-semibold text-fog-100">{totalActivities} aktivitas</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Kode Rust</dt>
              <dd className="font-semibold text-fog-100">Edition 2024 · rustc asli di server</dd>
            </div>
          </dl>
          {prerequisites.length > 0 ? (
            <div className="mt-4 border-t border-night-700/70 pt-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-fog-400">Disarankan sudah mengenal</p>
              <ul className="mt-2 space-y-1.5">
                {prerequisites.map((id) => (
                  <li key={id}>
                    <Link href={`/pelajaran/${id}`} className="text-sm text-aqua-300 underline decoration-aqua-400/40 underline-offset-4 hover:text-aqua-200">
                      {lessonTitles[id] ?? id}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-night-600 px-3.5 py-2.5 text-xs leading-relaxed text-fog-400">
              <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-aqua-300" />
              Tidak ada prasyarat. Pelajaran ini dirancang untuk dimulai dari nol.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------ Konsep ------------------------------------ */

const CALLOUT_STYLE = {
  tip: {
    box: "border-teal-700/35 bg-teal-600/10",
    title: "text-[#0f5f58]",
    icon: Lightbulb,
    label: "Tips",
  },
  warning: {
    box: "border-amber-700/40 bg-amber-500/15",
    title: "text-[#8a4b08]",
    icon: TriangleAlert,
    label: "Awas",
  },
  note: {
    box: "border-ink-500/25 bg-white/45",
    title: "text-ink-700",
    icon: Info,
    label: "Catatan",
  },
} as const;

export function ConceptView({
  concept,
  workedExample,
}: {
  concept: PublicLesson["concept"];
  workedExample: PublicLesson["workedExample"];
}) {
  return (
    <div className="space-y-6">
      <article className="reading-surface p-6 sm:p-9">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0f5f58]">Ruang baca · Konsep inti</p>
        <div className="mt-4 space-y-9">
          {concept.sections.map((section, i) => {
            const callout = section.callout;
            const CalloutIcon = callout ? CALLOUT_STYLE[callout.tone].icon : null;
            return (
              <section key={i} aria-label={section.heading}>
                <h2 className="text-[1.45rem] font-bold leading-snug sm:text-[1.65rem]">{section.heading}</h2>
                {section.paragraphs.map((p, pi) => (
                  <p key={pi} className="mt-3.5 text-[1.02rem] leading-8 text-ink-900/90">
                    {p}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 ? (
                  <ul className="mt-3.5 space-y-2.5">
                    {section.bullets.map((b, bi) => (
                      <li key={bi} className="flex items-start gap-3 text-[1rem] leading-7 text-ink-900/90">
                        <span aria-hidden className="mt-[0.62rem] h-2 w-2 shrink-0 rotate-45 rounded-[2px] bg-[#0f766e]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.code ? (
                  <figure className="mt-4">
                    <pre className="code-block text-[0.86rem]" tabIndex={0} aria-label={section.code.caption ?? "Contoh kode"}>
                      <code>{section.code.source}</code>
                    </pre>
                    {section.code.caption ? (
                      <figcaption className="mt-1.5 text-xs leading-relaxed text-[#6b5a47]">{section.code.caption}</figcaption>
                    ) : null}
                  </figure>
                ) : null}
                {callout && CalloutIcon ? (
                  <aside className={`mt-5 rounded-xl border px-4 py-3.5 ${CALLOUT_STYLE[callout.tone].box}`}>
                    <p className={`flex items-center gap-2 text-sm font-bold ${CALLOUT_STYLE[callout.tone].title}`}>
                      <CalloutIcon aria-hidden className="h-4 w-4 shrink-0" />
                      <span className="text-[0.68rem] uppercase tracking-[0.14em] opacity-80">{CALLOUT_STYLE[callout.tone].label}</span>
                      {callout.title}
                    </p>
                    <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-900/90">{callout.body}</p>
                  </aside>
                ) : null}
              </section>
            );
          })}
        </div>

        <div className="mt-10 border-t border-[#c9b48c] pt-8">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0f5f58]">
            <ListChecks aria-hidden className="h-4 w-4" /> Contoh terpecahkan
          </p>
          <h2 className="mt-2 text-[1.45rem] font-bold leading-snug sm:text-[1.65rem]">{workedExample.title}</h2>
          <div className="mt-3 rounded-xl border border-[#d3bd94] bg-white/55 px-4 py-3.5">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#6b5a47]">Soal</p>
            <p className="mt-1 text-[1rem] leading-7 text-ink-900">{workedExample.problem}</p>
          </div>
          <ol className="mt-5 space-y-5">
            {workedExample.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0f766e]/40 bg-[#0f766e]/10 font-mono text-sm font-bold text-[#0f5f58]">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[1.05rem] font-bold text-[#1f1710]">{step.subgoal}</h3>
                  <p className="mt-1.5 text-[1rem] leading-7 text-ink-900/90">{step.explanation}</p>
                  {step.code ? (
                    <pre className="code-block mt-3 text-[0.85rem]" tabIndex={0} aria-label={`Kode langkah ${i + 1}`}>
                      <code>{step.code}</code>
                    </pre>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          {workedExample.pitfall ? (
            <aside className="mt-6 rounded-xl border border-[#b45309]/40 bg-amber-500/15 px-4 py-3.5">
              <p className="flex items-center gap-2 text-sm font-bold text-[#8a4b08]">
                <TriangleAlert aria-hidden className="h-4 w-4 shrink-0" />
                <span className="text-[0.68rem] uppercase tracking-[0.14em] opacity-80">Jebakan umum</span>
                {workedExample.pitfall.title}
              </p>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-900/90">{workedExample.pitfall.explanation}</p>
            </aside>
          ) : null}
        </div>

        <div className="mt-10 border-t border-[#c9b48c] pt-8">
          <h2 className="flex items-center gap-2 text-[1.35rem] font-bold">
            <BookOpen aria-hidden className="h-5 w-5 text-[#0f5f58]" /> Glosarium
          </h2>
          <dl className="mt-4 grid gap-3.5 sm:grid-cols-2">
            {concept.glossary.map((item) => (
              <div key={item.term} className="rounded-xl border border-[#d3bd94] bg-white/55 px-4 py-3">
                <dt className="font-mono text-sm font-bold text-[#0f5f58]">{item.term}</dt>
                <dd className="mt-1 text-[0.93rem] leading-relaxed text-ink-900/90">{item.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </div>
  );
}
