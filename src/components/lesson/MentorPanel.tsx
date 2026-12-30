"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, CircleAlert, Lightbulb, Send, ShieldCheck, User, X } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

export type MentorContext = {
  key: number;
  activityId: string | null;
  activityTitle: string | null;
  hintsRevealed: number;
};

const QUICK_PROMPTS = [
  "Aku bingung harus mulai dari mana?",
  "Beri aku satu petunjuk kecil, jangan jawabannya.",
  "Jelaskan ulang konsep ini dengan bahasaku.",
];

export function MentorPanel({
  lessonId,
  lessonTitle,
  context,
  onClose,
}: {
  lessonId: string;
  lessonTitle: string;
  context: MentorContext;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: context.activityTitle
        ? `Halo! Aku teman belajar untuk aktivitas "${context.activityTitle}". Aku tidak menilai jawabanmu—penilaian ada di server. Ceritakan bagian mana yang membingungkan, atau minta satu petunjuk kecil.`
        : `Halo! Aku teman belajar untuk pelajaran "${lessonTitle}". Tanyakan konsep yang masih membingungkan, atau minta satu langkah berpikir. Aku tidak menilai jawabanmu.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"ai" | "static" | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.scrollIntoView({ block: "nearest" });
    el.focus({ preventScroll: true });
  }, []);

  async function send(text: string) {
    const message = text.trim();
    if (message.length < 2 || sending) return;
    setError(null);
    setSending(true);
    const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }));
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: message }];
    setMessages(nextMessages);
    setInput("");
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lessonId,
          activityId: context.activityId ?? "",
          message,
          history,
          hintsRevealed: context.hintsRevealed,
        }),
      });
      const json = (await res.json()) as { ok: true; mode: "ai" | "static"; reply: string } | { ok: false; error: string };
      if (!json.ok) {
        setError(json.error || "Mentor tidak dapat menjawab sekarang.");
        setMessages(messages);
        return;
      }
      setMode(json.mode);
      setMessages([...nextMessages, { role: "assistant", content: json.reply }]);
      requestAnimationFrame(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
      });
    } catch {
      setError("Tidak dapat terhubung ke Mentor. Coba lagi.");
      setMessages(messages);
    } finally {
      setSending(false);
    }
  }

  return (
    <section aria-label="AI Mentor" className="card flex max-h-[38rem] flex-col overflow-hidden">
      <header className="flex items-center gap-2.5 border-b border-night-700/70 px-4 py-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-aqua-500/15 text-aqua-200">
          <Bot aria-hidden className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-fog-100">AI Mentor</h3>
          <p className="truncate text-[0.7rem] text-fog-400">
            {context.activityTitle ? `Konteks: ${context.activityTitle}` : `Konteks: ${lessonTitle}`}
          </p>
        </div>
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm" aria-label="Tutup panel mentor">
          <X aria-hidden className="h-4 w-4" />
        </button>
      </header>

      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`flex items-start gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <span
              aria-hidden
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                m.role === "user" ? "bg-gold-400/20 text-gold-200" : "bg-aqua-500/15 text-aqua-200"
              }`}
            >
              {m.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
            </span>
            <p
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-tr-sm bg-gold-400/15 text-gold-50"
                  : "rounded-tl-sm bg-night-800/90 text-fog-200"
              }`}
            >
              <span className="sr-only">{m.role === "user" ? "Kamu: " : "Mentor: "}</span>
              {m.content}
            </p>
          </div>
        ))}
        {sending ? (
          <p className="flex items-center gap-2 pl-8 text-xs text-fog-400">
            <Lightbulb aria-hidden className="h-3.5 w-3.5 animate-pulse text-gold-300" /> Mentor sedang berpikir…
          </p>
        ) : null}
      </div>

      {messages.length <= 1 ? (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void send(prompt)}
              disabled={sending}
              className="rounded-full border border-night-600 bg-night-950/60 px-2.5 py-1 text-[0.7rem] text-fog-300 transition hover:border-aqua-400/60 hover:text-aqua-100"
            >
              {prompt}
            </button>
          ))}
        </div>
      ) : null}

      {mode === "static" ? (
        <p className="mx-4 mb-2 flex items-start gap-1.5 rounded-lg border border-night-600 bg-night-950/60 px-2.5 py-2 text-[0.7rem] leading-relaxed text-fog-400">
          <ShieldCheck aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Mode statis: AI belum diaktifkan di server ini, jadi Mentor memberi petunjuk bawaan dari materi. Penilaian tetap di server.
        </p>
      ) : null}

      {error ? (
        <p role="alert" className="mx-4 mb-2 flex items-start gap-1.5 rounded-lg border border-rose-400/50 bg-rose-500/10 px-2.5 py-2 text-xs text-rose-100">
          <CircleAlert aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
        </p>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex items-end gap-2 border-t border-night-700/70 p-3"
      >
        <label htmlFor="mentor-input" className="sr-only">
          Tulis pertanyaan untuk AI Mentor
        </label>
        <textarea
          ref={inputRef}
          id="mentor-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(input);
            }
          }}
          rows={2}
          maxLength={1500}
          placeholder="Tanya sesuatu tentang materi ini…"
          className="min-h-0 flex-1 resize-none rounded-xl border border-night-600 bg-night-950/70 px-3 py-2 text-sm text-fog-100 outline-none placeholder:text-fog-400 focus:border-aqua-400 focus:ring-2 focus:ring-aqua-400/25"
        />
        <button type="submit" disabled={sending || input.trim().length < 2} className="btn btn-primary btn-sm" aria-label="Kirim pertanyaan">
          <Send aria-hidden className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
