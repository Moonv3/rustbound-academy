export type Diagnostic = {
  severity: "error" | "warning" | "note" | "help";
  code: string | null;
  message: string;
  line: number | null;
  column: number | null;
  label: string | null;
};

type RawSpan = {
  file_name?: string;
  line_start?: number;
  line_end?: number;
  column_start?: number;
  column_end?: number;
  is_primary?: boolean;
  label?: string | null;
};

type RawDiagnostic = {
  $message_type?: string;
  message?: string;
  level?: string;
  code?: { code?: string } | null;
  spans?: RawSpan[];
};

export type ParsedDiagnostics = {
  diagnostics: Diagnostic[];
  /** true bila ada error yang menunjuk ke kode tes tersembunyi (baris setelah kode pengguna). */
  hiddenRegionError: boolean;
  errorCount: number;
};

const SEVERITIES = new Set(["error", "warning", "note", "help"]);

/**
 * Mengurai stderr `rustc --error-format=json` menjadi Diagnostic yang aman ditampilkan.
 * Diagnostic yang menunjuk baris di luar kode pengguna (mis. modul hidden test) tidak pernah
 * dikembalikan detailnya; pemanggil hanya menerima penanda hiddenRegionError.
 */
export function parseRustcDiagnostics(stderr: string, options?: { userLineCount?: number }): ParsedDiagnostics {
  const userLineCount = options?.userLineCount ?? Number.POSITIVE_INFINITY;
  const diagnostics: Diagnostic[] = [];
  let hiddenRegionError = false;

  for (const rawLine of stderr.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith("{") || !line.endsWith("}")) continue;
    let parsed: RawDiagnostic;
    try {
      parsed = JSON.parse(line) as RawDiagnostic;
    } catch {
      continue;
    }
    if (parsed.$message_type && parsed.$message_type !== "diagnostic") continue;
    const level = typeof parsed.level === "string" ? parsed.level : "error";
    if (!SEVERITIES.has(level)) continue;
    const severity = level as Diagnostic["severity"];
    const message = typeof parsed.message === "string" ? parsed.message : "";
    if (!message) continue;

    const spans = Array.isArray(parsed.spans) ? parsed.spans : [];
    const primary = spans.find((s) => s.is_primary) ?? spans[0];
    const spanLine = typeof primary?.line_start === "number" ? primary.line_start : null;
    const spanFile = primary?.file_name ?? "";
    const pointsToHidden =
      (spanLine !== null && spanLine > userLineCount) ||
      /__rb_hidden_tests/.test(message) ||
      (spanFile !== "" && !/main\.rs$/.test(spanFile) && !/^</.test(spanFile));

    if (pointsToHidden) {
      if (severity === "error") hiddenRegionError = true;
      continue;
    }

    const code = parsed.code && typeof parsed.code.code === "string" ? parsed.code.code : null;
    const spanLabel = typeof primary?.label === "string" && primary.label.trim() ? primary.label.trim() : null;
    diagnostics.push({
      severity,
      code,
      message,
      line: spanLine,
      column: typeof primary?.column_start === "number" ? primary.column_start : null,
      label: spanLabel && !/__rb_hidden_tests/.test(spanLabel) ? spanLabel : null,
    });
  }

  const errorCount = diagnostics.filter((d) => d.severity === "error").length + (hiddenRegionError ? 1 : 0);
  return { diagnostics, hiddenRegionError, errorCount };
}

/** Pesan ramah untuk error yang terjadi di wilayah tes tersembunyi. */
export const HIDDEN_REGION_MESSAGE =
  "Kode belum bisa diuji karena kontrak fungsi tidak sesuai. Periksa kembali nama fungsi, jumlah dan tipe parameter, serta tipe kembalian—jangan mengubah signature yang diberikan.";

/** Menghitung jumlah baris kode pengguna untuk membatasi nomor baris diagnostik. */
export function countLines(source: string): number {
  return source.replace(/\r\n/g, "\n").split("\n").length;
}

/** Menormalkan stdout untuk perbandingan: CRLF → LF, spasi di ujung baris dibuang, ujung kosong dipangkas. */
export function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n+$/g, "");
}
