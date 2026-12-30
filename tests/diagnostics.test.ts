import { describe, expect, it } from "vitest";
import { HIDDEN_REGION_MESSAGE, countLines, normalizeOutput, parseRustcDiagnostics } from "@/lib/runner/diagnostics";

function diagLine(value: Record<string, unknown>): string {
  return JSON.stringify({ $message_type: "diagnostic", ...value });
}

describe("parser diagnostik rustc", () => {
  const stderr = [
    "Compiling rustbound_main v0.1.0",
    diagLine({
      level: "error",
      code: { code: "E0425" },
      message: "cannot find value `x` in this scope",
      spans: [{ file_name: "main.rs", line_start: 3, column_start: 5, is_primary: true, label: "not found in this scope" }],
    }),
    diagLine({
      level: "warning",
      code: { code: "unused_variables" },
      message: "unused variable: `y`",
      spans: [{ file_name: "main.rs", line_start: 4, column_start: 9, is_primary: true, label: null }],
    }),
    diagLine({ $message_type: "artifact", level: "note", message: "artifact notification" }),
    "not a json line",
  ].join("\n");

  it("mengurai diagnostik error dan peringatan pada kode pengguna", () => {
    const parsed = parseRustcDiagnostics(stderr, { userLineCount: 6 });
    expect(parsed.errorCount).toBe(1);
    expect(parsed.hiddenRegionError).toBe(false);
    expect(parsed.diagnostics).toHaveLength(2);
    expect(parsed.diagnostics[0]).toEqual({
      severity: "error",
      code: "E0425",
      message: "cannot find value `x` in this scope",
      line: 3,
      column: 5,
      label: "not found in this scope",
    });
    expect(parsed.diagnostics[1].severity).toBe("warning");
    expect(parsed.diagnostics[1].line).toBe(4);
  });

  it("menyembunyikan error yang menunjuk ke baris setelah kode pengguna (tes tersembunyi)", () => {
    const hidden = diagLine({
      level: "error",
      code: { code: "E0061" },
      message: "this function takes 1 argument but 2 arguments were supplied",
      spans: [{ file_name: "main.rs", line_start: 14, column_start: 9, is_primary: true, label: "in this macro invocation" }],
    });
    const parsed = parseRustcDiagnostics(hidden, { userLineCount: 6 });
    expect(parsed.diagnostics).toHaveLength(0);
    expect(parsed.hiddenRegionError).toBe(true);
    expect(parsed.errorCount).toBe(1);
    expect(JSON.stringify(parsed)).not.toContain("this function takes");
  });

  it("menyembunyikan error yang menyebut modul tes tersembunyi walau barisnya terlihat", () => {
    const leak = diagLine({
      level: "error",
      message: "no method named `foo` found for type `i32` in `__rb_hidden_tests`",
      spans: [{ file_name: "main.rs", line_start: 2, column_start: 1, is_primary: true, label: null }],
    });
    const parsed = parseRustcDiagnostics(leak, { userLineCount: 10 });
    expect(parsed.diagnostics).toHaveLength(0);
    expect(parsed.hiddenRegionError).toBe(true);
  });

  it("menyembunyikan diagnostik dari file selain main.rs", () => {
    const other = diagLine({
      level: "error",
      message: "mismatched types",
      spans: [{ file_name: "src/rahasia.rs", line_start: 1, column_start: 1, is_primary: true, label: null }],
    });
    const parsed = parseRustcDiagnostics(other, { userLineCount: 200 });
    expect(parsed.diagnostics).toHaveLength(0);
    expect(parsed.hiddenRegionError).toBe(true);
  });

  it("pesan ramah untuk kontrak fungsi yang salah tersedia", () => {
    expect(HIDDEN_REGION_MESSAGE).toContain("signature");
  });
});

describe("utilitas keluaran", () => {
  it("menormalkan CRLF, spasi di ujung baris, dan baris kosong di akhir", () => {
    expect(normalizeOutput("halo  \r\ndunia\r\n\r\n")).toBe("halo\ndunia");
    expect(normalizeOutput("a\nb\n")).toBe("a\nb");
    expect(normalizeOutput("a\nb")).toBe("a\nb");
  });

  it("menghitung jumlah baris setelah normalisasi CRLF", () => {
    expect(countLines("a\nb\nc")).toBe(3);
    expect(countLines("a\r\nb")).toBe(2);
  });
});
