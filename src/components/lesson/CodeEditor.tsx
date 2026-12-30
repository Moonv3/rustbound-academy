"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Braces, TextCursorInput } from "lucide-react";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView } from "@codemirror/view";
import { tags } from "@lezer/highlight";
import { rust } from "@codemirror/lang-rust";

const CodeMirror = dynamic(() => import("@uiw/react-codemirror"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-56 items-center justify-center rounded-xl border border-night-600 bg-[#0a1222] text-sm text-fog-400">
      Memuat editor kode…
    </div>
  ),
});

const rustHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.definitionKeyword, tags.moduleKeyword], color: "#5eead4" },
  { tag: [tags.string, tags.special(tags.string)], color: "#fcd34d" },
  { tag: [tags.number, tags.bool, tags.null], color: "#fda4af" },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: "#7f92ad", fontStyle: "italic" },
  { tag: [tags.macroName], color: "#fbbf24" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "#93c5fd" },
  { tag: [tags.typeName, tags.className, tags.namespace], color: "#a5b4fc" },
  { tag: [tags.labelName, tags.attributeName], color: "#fb923c" },
  { tag: [tags.variableName, tags.propertyName], color: "#e2e8f0" },
  { tag: [tags.operator, tags.punctuation], color: "#94a3b8" },
  { tag: tags.invalid, color: "#fb7185" },
]);

const rustLanguage = rust();

export function CodeEditor({
  value,
  onChange,
  label,
  minHeight = "17rem",
  readOnly = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  minHeight?: string;
  readOnly?: boolean;
}) {
  const [mode, setMode] = useState<"editor" | "plain">("editor");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const extensions = useMemo(
    () => [rustLanguage, syntaxHighlighting(rustHighlight), EditorView.contentAttributes.of({ "aria-label": label })],
    [label],
  );

  function handleTextareaKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") {
      event.currentTarget.blur();
      return;
    }
    if (event.key === "Tab" && !event.shiftKey && !readOnly) {
      event.preventDefault();
      const el = event.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = `${value.slice(0, start)}    ${value.slice(end)}`;
      onChange(next);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 4;
          textareaRef.current.selectionEnd = start + 4;
        }
      });
    }
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-fog-400">Kode Rust · Edition 2024</span>
        <div role="group" aria-label="Mode editor" className="inline-flex rounded-lg border border-night-600 bg-night-950/60 p-0.5">
          <button
            type="button"
            aria-pressed={mode === "editor"}
            onClick={() => setMode("editor")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              mode === "editor" ? "bg-aqua-500/20 text-aqua-100" : "text-fog-400 hover:text-fog-100"
            }`}
          >
            <Braces aria-hidden className="h-3.5 w-3.5" /> Editor kode
          </button>
          <button
            type="button"
            aria-pressed={mode === "plain"}
            onClick={() => setMode("plain")}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              mode === "plain" ? "bg-aqua-500/20 text-aqua-100" : "text-fog-400 hover:text-fog-100"
            }`}
          >
            <TextCursorInput aria-hidden className="h-3.5 w-3.5" /> Teks polos
          </button>
        </div>
      </div>

      {mode === "editor" ? (
        <div className="code-editor overflow-hidden rounded-xl border border-night-600">
          <CodeMirror
            value={value}
            onChange={onChange}
            extensions={extensions}
            editable={!readOnly}
            readOnly={readOnly}
            height={minHeight}
            basicSetup={{
              lineNumbers: true,
              foldGutter: false,
              highlightActiveLine: true,
              highlightActiveLineGutter: true,
              autocompletion: false,
              bracketMatching: true,
              closeBrackets: true,
              indentOnInput: true,
              tabSize: 4,
            }}
          />
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          aria-label={label}
          className="code-textarea"
          style={{ minHeight }}
          value={value}
          readOnly={readOnly}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleTextareaKeyDown}
        />
      )}
      <p className="mt-1.5 text-xs text-fog-400">
        Tab menyisipkan spasi. Di mode teks polos, tekan Esc untuk keluar dari kotak kode.
      </p>
    </div>
  );
}
