import { CircleAlert, Info, TriangleAlert } from "lucide-react";
import type { Diagnostic } from "@/lib/runner/diagnostics";

const SEVERITY_META: Record<Diagnostic["severity"], { label: string; className: string; icon: typeof Info }> = {
  error: { label: "Error", className: "border-rose-400/50 bg-rose-500/10 text-rose-100", icon: CircleAlert },
  warning: { label: "Peringatan", className: "border-gold-400/45 bg-gold-400/10 text-gold-100", icon: TriangleAlert },
  note: { label: "Catatan", className: "border-night-500 bg-night-800/70 text-fog-200", icon: Info },
  help: { label: "Saran", className: "border-aqua-400/45 bg-aqua-500/10 text-aqua-100", icon: Info },
};

export function DiagnosticsList({ diagnostics }: { diagnostics: Diagnostic[] }) {
  const visible = diagnostics.filter((d) => d.severity === "error" || d.severity === "warning" || d.severity === "help");
  if (visible.length === 0) return null;
  return (
    <ul className="mt-3 space-y-2" aria-label="Diagnostik compiler">
      {visible.map((d, i) => {
        const meta = SEVERITY_META[d.severity];
        const Icon = meta.icon;
        return (
          <li key={`${d.code ?? "diag"}-${i}`} className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${meta.className}`}>
            <Icon aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold leading-snug">
                {meta.label}
                {d.code ? <span className="ml-1.5 font-mono text-xs opacity-80">[{d.code}]</span> : null}
                {d.line ? <span className="ml-1.5 font-mono text-xs opacity-80">baris {d.line}{d.column ? `:${d.column}` : ""}</span> : null}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words font-mono text-[0.82rem] leading-relaxed">{d.message}</p>
              {d.label ? <p className="mt-1 text-xs opacity-90">↳ {d.label}</p> : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
