import {
  Compass,
  Cpu,
  DoorOpen,
  DraftingCompass,
  Gem,
  Landmark,
  Lighthouse,
  Map as MapIcon,
  Route,
  ScrollText,
  Shield,
  Sparkles,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { PanelVisual } from "@/content/schema";

type VisualMeta = {
  icon: LucideIcon;
  label: string;
  background: string;
};

export const VISUAL_META: Record<PanelVisual, VisualMeta> = {
  terminal: {
    icon: Terminal,
    label: "Terminal",
    background: "linear-gradient(135deg, #0b1220 0%, #0f3b3b 52%, #0f766e 100%)",
  },
  machine: {
    icon: Cpu,
    label: "Mesin",
    background: "linear-gradient(135deg, #0f172a 0%, #334155 55%, #0f766e 100%)",
  },
  academy: {
    icon: Landmark,
    label: "Akademi",
    background: "linear-gradient(135deg, #17153a 0%, #312e81 55%, #0f766e 100%)",
  },
  path: {
    icon: Route,
    label: "Jalur",
    background: "linear-gradient(135deg, #211240 0%, #5b21b6 55%, #0f766e 100%)",
  },
  scroll: {
    icon: ScrollText,
    label: "Gulungan",
    background: "linear-gradient(135deg, #451a03 0%, #b45309 55%, #f59e0b 100%)",
  },
  guardian: {
    icon: Shield,
    label: "Penjaga",
    background: "linear-gradient(135deg, #0a1120 0%, #1e3a8a 55%, #0f766e 100%)",
  },
  map: {
    icon: MapIcon,
    label: "Peta",
    background: "linear-gradient(135deg, #052e16 0%, #0f766e 55%, #0e7490 100%)",
  },
  treasury: {
    icon: Gem,
    label: "Perbendaharaan",
    background: "linear-gradient(135deg, #422006 0%, #b45309 50%, #fbbf24 100%)",
  },
  storm: {
    icon: Zap,
    label: "Badai",
    background: "linear-gradient(135deg, #1e1b4b 0%, #3730a3 55%, #0ea5e9 100%)",
  },
  architect: {
    icon: DraftingCompass,
    label: "Arsitek",
    background: "linear-gradient(135deg, #042f2e 0%, #0f766e 55%, #155e75 100%)",
  },
  expedition: {
    icon: Compass,
    label: "Ekspedisi",
    background: "linear-gradient(135deg, #431407 0%, #c2410c 55%, #f59e0b 100%)",
  },
  lighthouse: {
    icon: Lighthouse,
    label: "Mercusuar",
    background: "linear-gradient(135deg, #082f49 0%, #0369a1 55%, #38bdf8 100%)",
  },
  portal: {
    icon: DoorOpen,
    label: "Portal",
    background: "linear-gradient(135deg, #2e1065 0%, #7e22ce 55%, #db2777 100%)",
  },
  spark: {
    icon: Sparkles,
    label: "Percikan",
    background: "linear-gradient(135deg, #0f3b3b 0%, #14b8a6 55%, #f59e0b 100%)",
  },
};

type PanelArtProps = {
  visual: PanelVisual;
  alt: string;
  title?: string;
  caption?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

/** Panel bergaya manhwa berbasis CSS + ikon. Dekoratif namun tetap punya teks alternatif. */
export function PanelArt({ visual, alt, title, caption, size = "md", className = "" }: PanelArtProps) {
  const meta = VISUAL_META[visual];
  const Icon = meta.icon;
  const height = size === "sm" ? "min-h-40" : size === "lg" ? "min-h-[22rem]" : "min-h-56";
  const iconSize = size === "sm" ? "h-10 w-10" : size === "lg" ? "h-20 w-20" : "h-14 w-14";
  return (
    <div
      role="img"
      aria-label={alt}
      className={`panel-art ${height} ${className}`}
      style={{ background: meta.background }}
    >
      <div className="flex h-full flex-col justify-between gap-4 p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
            <Icon aria-hidden className="h-3.5 w-3.5" />
            {meta.label}
          </span>
          <span className="flex gap-1" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-white/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          </span>
        </div>

        <div className="relative flex items-center justify-center" aria-hidden>
          <div className="absolute h-36 w-36 rounded-full border border-white/20 sm:h-44 sm:w-44" />
          <div className="absolute h-48 w-48 rotate-12 rounded-[2rem] border border-dashed border-white/15 sm:h-56 sm:w-56" />
          <div className="absolute h-24 w-24 rotate-45 rounded-2xl bg-white/10 blur-md" />
          <Icon className={`${iconSize} text-white drop-shadow-[0_8px_22px_rgba(0,0,0,0.5)]`} strokeWidth={1.35} />
        </div>

        {title || caption ? (
          <div className="relative">
            {title ? <p className="font-display text-lg font-bold leading-snug text-white drop-shadow">{title}</p> : null}
            {caption ? <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-white/85">{caption}</p> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
