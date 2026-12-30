import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/index";
import { checkRust, runHiddenTests, runProgram } from "@/lib/runner";

const codeTests = LESSONS.flatMap((lesson) => lesson.activities.filter((a) => a.kind === "code-test"));
const codeRuns = LESSONS.flatMap((lesson) => lesson.activities.filter((a) => a.kind === "code-run"));

describe("integrasi runner rustc nyata", () => {
  it("mode check: kode benar lolos, kode salah menghasilkan diagnostik yang bisa dibaca", async () => {
    const ok = await checkRust('fn main() {\n    println!("halo");\n}\n');
    expect(ok.success).toBe(true);
    expect(ok.diagnostics).toEqual([]);

    const bad = await checkRust('fn main() {\n    let x: i32 = "bukan angka";\n}\n');
    expect(bad.success).toBe(false);
    expect(bad.diagnostics.length).toBeGreaterThan(0);
    const error = bad.diagnostics.find((d) => d.severity === "error");
    expect(error).toBeTruthy();
    expect(error?.line).toBe(2);
    expect(error?.message.length).toBeGreaterThan(3);
  });

  it("mode check lib: aktivitas code-test tanpa fn main bisa diperiksa kompilasinya", async () => {
    const activity = codeTests.find((a) => a.id === "m15-guided-1");
    expect(activity?.kind).toBe("code-test");
    if (!activity || activity.kind !== "code-test") return;

    const asLib = await checkRust(activity.starterCode, "lib");
    expect(asLib.success).toBe(true);
    expect(asLib.diagnostics).toEqual([]);

    const broken = await checkRust(`${activity.starterCode}\nfn rusak() -> i32 { "bukan angka" }`, "lib");
    expect(broken.success).toBe(false);
    expect(broken.diagnostics.some((d) => d.severity === "error")).toBe(true);

    // Mode default tetap memperlakukan sumber sebagai program utuh yang membutuhkan fn main.
    const asBin = await checkRust(activity.starterCode);
    expect(asBin.success).toBe(false);
  });

  it("menolak sumber kosong atau berlebihan tanpa menjalankan compiler", async () => {
    const empty = await checkRust("   ");
    expect(empty.success).toBe(false);
    expect(empty.message).toContain("kosong");
    const huge = "x".repeat(20_001);
    const res = await checkRust(huge);
    expect(res.success).toBe(false);
    expect(res.message).toContain("terlalu panjang");
  });

  it("setiap solusi contoh code-test lulus semua tes tersembunyi", async () => {
    expect(codeTests.length).toBeGreaterThanOrEqual(2);
    for (const activity of codeTests) {
      if (activity.kind !== "code-test") continue;
      const result = await runHiddenTests(activity.workedSolution, activity.hiddenTests);
      expect(result.success, `${activity.id}: ${result.message ?? ""} ${JSON.stringify(result.diagnostics)}`).toBe(true);
      expect(result.testsPassed).toBe(result.testsTotal);
      expect(result.testsTotal).toBeGreaterThanOrEqual(2);
      expect(result.failedCases).toEqual([]);
    }
  }, 60_000);

  it("starter code code-test tidak langsung lulus semua tes (kecuali memang sudah benar)", async () => {
    for (const activity of codeTests) {
      if (activity.kind !== "code-test") continue;
      if (activity.starterCode.trim() === activity.workedSolution.trim()) continue;
      const result = await runHiddenTests(activity.starterCode, activity.hiddenTests);
      expect(result.success, `${activity.id}: starter code seharusnya belum lulus penuh`).toBe(false);
      expect(result.testsPassed).toBeLessThan(result.testsTotal);
    }
  }, 60_000);

  it("tes tersembunyi yang gagal tidak membocorkan isi tes pada diagnostik", async () => {
    for (const activity of codeTests) {
      if (activity.kind !== "code-test") continue;
      // Rusak signature fungsi: tes tersembunyi gagal dikompilasi.
      const broken = activity.workedSolution.replace(/fn\s+[a-zA-Z_][a-zA-Z0-9_]*\s*\(/, "fn __salah_nama(");
      if (broken === activity.workedSolution) continue;
      const result = await runHiddenTests(broken, activity.hiddenTests);
      expect(result.success).toBe(false);
      expect(JSON.stringify(result)).not.toContain("__rb_hidden_tests");
      // Nama fungsi yang memang sudah ada di kode publik (mis. method trait) bukan rahasia;
      // yang tidak boleh bocor adalah nama helper/tes yang hanya didefinisikan di hiddenTests.
      const publicFnNames = new Set(
        [...activity.workedSolution.matchAll(/fn\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g)].map((m) => m[1]),
      );
      const hiddenTestNames = [...activity.hiddenTests.matchAll(/fn\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g)].map((m) => m[1]);
      for (const name of hiddenTestNames) {
        if (publicFnNames.has(name)) continue;
        expect(JSON.stringify(result.diagnostics)).not.toContain(name);
      }
    }
  }, 60_000);

  it("setiap solusi contoh code-run lulus semua kasus publik dan tersembunyi", async () => {
    expect(codeRuns.length).toBeGreaterThanOrEqual(1);
    for (const activity of codeRuns) {
      if (activity.kind !== "code-run") continue;
      const result = await runProgram(activity.workedSolution, activity.examples, activity.hiddenCases);
      expect(result.success, `${activity.id}: ${result.message ?? ""} ${JSON.stringify(result.cases)}`).toBe(true);
      expect(result.cases).toHaveLength(activity.examples.length + activity.hiddenCases.length);
      const hidden = result.cases.filter((c) => c.hidden);
      expect(hidden).toHaveLength(activity.hiddenCases.length);
      for (const c of hidden) {
        expect(c.passed).toBe(true);
        expect("expected" in c).toBe(false);
        expect("actual" in c).toBe(false);
      }
      for (const c of result.cases.filter((x) => !x.hidden)) {
        expect(typeof c.expected).toBe("string");
        expect(typeof c.actual).toBe("string");
      }
    }
  }, 60_000);

  it("program yang keluarannya salah gagal pada kasus publik tanpa membocorkan detail kasus tersembunyi", async () => {
    const activity = codeRuns.find((a) => a.kind === "code-run");
    if (!activity || activity.kind !== "code-run") throw new Error("Tidak ada aktivitas code-run");
    const wrong = "fn main() {\n    println!(\"keluaran yang jelas salah\");\n}\n";
    const result = await runProgram(wrong, activity.examples, activity.hiddenCases);
    expect(result.success).toBe(false);
    const hidden = result.cases.filter((c) => c.hidden);
    expect(hidden.length).toBe(activity.hiddenCases.length);
    for (const c of hidden) {
      expect(c.passed).toBe(false);
      expect(c.error).toBeTruthy();
      expect("expected" in c).toBe(false);
      expect("actual" in c).toBe(false);
    }
    const pub = result.cases.filter((c) => !c.hidden);
    expect(pub.every((c) => c.passed === false)).toBe(true);
    expect(pub.every((c) => typeof c.expected === "string" && typeof c.actual === "string")).toBe(true);
  }, 60_000);

  it("program dengan loop tak berujung dihentikan oleh batas waktu", async () => {
    const loop = "fn main() {\n    loop {}\n}\n";
    const result = await runProgram(loop, [{ name: "kasus", stdin: "", expectedStdout: "x" }], []);
    expect(result.success).toBe(false);
    expect(result.cases[0]?.passed).toBe(false);
    expect(result.cases[0]?.error ?? "").toMatch(/Waktu habis/i);
  }, 30_000);
});
