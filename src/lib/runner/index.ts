import "server-only";
import { spawn } from "node:child_process";
import { chmod, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  HIDDEN_REGION_MESSAGE,
  countLines,
  normalizeOutput,
  parseRustcDiagnostics,
  type Diagnostic,
} from "./diagnostics";

export const CODE_LIMITS = {
  maxSourceChars: 20_000,
  maxHiddenTests: 40,
  maxRunCases: 30,
  compileTimeoutMs: 25_000,
  testTimeoutMs: 5_000,
  runTimeoutMs: 2_500,
  maxOutputChars: 65_536,
};

export type CheckResult = {
  success: boolean;
  diagnostics: Diagnostic[];
  message?: string;
};

export type TestResult = CheckResult & {
  testsPassed: number;
  testsTotal: number;
  failedCases: number[];
  timedOut?: boolean;
};

export type RunCaseInput = { name: string; stdin: string; expectedStdout: string };

export type RunCaseResult = {
  name: string;
  hidden: boolean;
  passed: boolean;
  expected?: string;
  actual?: string;
  error?: string;
};

export type RunResult = CheckResult & {
  cases: RunCaseResult[];
};

type ExecResult = {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  error?: string;
  outputLimitExceeded?: boolean;
};

type TcpExecOptions = {
  cwd?: string;
  stdin?: string;
  timeoutMs: number;
};

function killTree(child: ReturnType<typeof spawn>): void {
  if (child.pid == null) {
    try {
      child.kill("SIGKILL");
    } catch {
      /* proses mungkin sudah selesai */
    }
    return;
  }
  if (process.platform === "win32") {
    try {
      const killer = spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
        windowsHide: true,
      });
      killer.on("error", () => {
        try {
          child.kill();
        } catch {
          /* abaikan */
        }
      });
    } catch {
      try {
        child.kill();
      } catch {
        /* abaikan */
      }
    }
  } else {
    try {
      process.kill(-child.pid, "SIGKILL");
    } catch {
      try {
        child.kill("SIGKILL");
      } catch {
        /* abaikan */
      }
    }
  }
}

/** Menjalankan proses dengan batas waktu dan batas output. Tidak memakai shell. */
function execProcess(program: string, args: string[], options: TcpExecOptions): Promise<ExecResult> {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let done = false;
    let timedOut = false;
    let outputLimitExceeded = false;
    let settledError: string | undefined;

    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(program, args, {
        cwd: options.cwd,
        stdio: ["pipe", "pipe", "pipe"],
        windowsHide: true,
        detached: process.platform !== "win32",
      });
    } catch (error) {
      resolve({ code: null, stdout: "", stderr: "", timedOut: false, error: error instanceof Error ? error.message : String(error) });
      return;
    }

    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve({ code: exitCode, stdout, stderr, timedOut, error: settledError, outputLimitExceeded });
    };

    let exitCode: number | null = null;
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
      // Beri waktu singkat agar event close terkirim; jika tidak, selesaikan paksa.
      setTimeout(finish, 750);
    }, options.timeoutMs);

    const append = (chunk: Buffer, which: "stdout" | "stderr") => {
      if (done) return;
      const text = chunk.toString("utf8");
      if (which === "stdout") stdout += text;
      else stderr += text;
      if (stdout.length + stderr.length > CODE_LIMITS.maxOutputChars * 2) {
        outputLimitExceeded = true;
        timedOut = true;
        killTree(child);
      }
    };

    child.stdout?.on("data", (chunk: Buffer) => append(chunk, "stdout"));
    child.stderr?.on("data", (chunk: Buffer) => append(chunk, "stderr"));
    child.on("error", (error: NodeJS.ErrnoException) => {
      settledError = error.code === "ENOENT" ? "perintah tidak ditemukan" : error.message;
      finish();
    });
    child.on("close", (code) => {
      exitCode = code;
      finish();
    });

    try {
      if (options.stdin !== undefined) child.stdin?.write(options.stdin);
      child.stdin?.end();
    } catch {
      /* pipe mungkin sudah tertutup */
    }
  });
}

type Backend = "local" | "docker";

function backend(): Backend {
  return process.env.RUNNER_BACKEND === "docker" ? "docker" : "local";
}

function dockerImage(): string {
  return process.env.RUNNER_DOCKER_IMAGE || "rustbound-runner:1.101.0";
}

function dockerPrefix(workDir: string, readOnly: boolean): string[] {
  return [
    "run",
    "--rm",
    "--network",
    "none",
    "--memory",
    "128m",
    "--cpus",
    "1",
    "--pids-limit",
    "64",
    "--read-only",
    "--tmpfs",
    "/tmp:rw,nosuid,nodev,size=16m",
    "--cap-drop",
    "ALL",
    "--security-opt",
    "no-new-privileges",
    "-v",
    `${workDir}:/work${readOnly ? ":ro" : ""}`,
    "-w",
    "/work",
    dockerImage(),
  ];
}

function binName(mode: "bin" | "test"): string {
  const name = mode === "test" ? "tests" : "program";
  return process.platform === "win32" && backend() === "local" ? `${name}.exe` : name;
}

async function compile(
  workDir: string,
  source: string,
  mode: "check" | "check-lib" | "bin" | "test",
): Promise<ExecResult> {
  const mainPath = path.join(workDir, "main.rs");
  await writeFile(mainPath, source, "utf8");
  const outDir = path.join(workDir, "out");
  await mkdir(outDir, { recursive: true });
  if (backend() === "docker" && process.platform !== "win32") {
    // Kontainer berjalan sebagai pengguna non-root; beri izin tulis pada folder kerja sementara.
    await chmod(workDir, 0o777).catch(() => undefined);
    await chmod(mainPath, 0o644).catch(() => undefined);
    await chmod(outDir, 0o777).catch(() => undefined);
  }

  const crateType = mode === "test" ? "--test" : mode === "check-lib" ? "--crate-type=lib" : "--crate-type=bin";
  const crateName = mode === "test" ? "rustbound_tests" : mode === "check-lib" ? "rustbound_check" : "rustbound_main";
  const isCheck = mode === "check" || mode === "check-lib";
  const output = isCheck ? "out/check.rmeta" : `out/${binName(mode === "test" ? "test" : "bin")}`;
  const rustcArgs = [
    "--edition",
    "2024",
    crateType,
    "--error-format=json",
    "--color=never",
    "-A",
    "warnings",
    "--crate-name",
    crateName,
  ];
  if (isCheck) rustcArgs.push("--emit=metadata");
  rustcArgs.push("-o", output, "main.rs");

  if (backend() === "docker") {
    return execProcess("docker", [...dockerPrefix(workDir, false), "rustc", ...rustcArgs], {
      timeoutMs: CODE_LIMITS.compileTimeoutMs,
    });
  }
  return execProcess(process.env.RUSTC || "rustc", rustcArgs, {
    cwd: workDir,
    timeoutMs: CODE_LIMITS.compileTimeoutMs,
  });
}

async function runCompiled(
  workDir: string,
  mode: "bin" | "test",
  args: string[],
  options: { stdin?: string; timeoutMs: number },
): Promise<ExecResult> {
  if (backend() === "docker") {
    return execProcess(
      "docker",
      [...dockerPrefix(workDir, true), `/work/out/${binName(mode === "test" ? "test" : "bin")}`, ...args],
      { stdin: options.stdin, timeoutMs: options.timeoutMs },
    );
  }
  return execProcess(path.join(workDir, "out", binName(mode === "test" ? "test" : "bin")), args, {
    cwd: workDir,
    stdin: options.stdin,
    timeoutMs: options.timeoutMs,
  });
}

function compilerUnavailable(result: ExecResult): string | undefined {
  if (result.error === "perintah tidak ditemukan") {
    return backend() === "docker"
      ? "Runner Docker tidak dapat dijalankan: perintah `docker` tidak ditemukan. Pasang Docker Desktop, atau gunakan RUNNER_BACKEND=local untuk pengembangan."
      : "Compiler Rust tidak ditemukan di server. Pasang Rust toolchain (rustc) atau atur variabel RUSTC.";
  }
  return undefined;
}

function genericFailureMessage(result: ExecResult): string | undefined {
  const unavailable = compilerUnavailable(result);
  if (unavailable) return unavailable;
  if (result.error) return `Gagal menjalankan compiler: ${result.error}`;
  if (result.timedOut) return "Kompilasi melebihi batas waktu.";
  if (result.outputLimitExceeded) return "Kompilasi menghasilkan output terlalu besar.";
  return undefined;
}

export function validateSource(source: unknown): string | null {
  if (typeof source !== "string") return "Kode sumber tidak valid.";
  if (source.trim().length === 0) return "Kode masih kosong. Tulis solusimu dulu.";
  if (source.length > CODE_LIMITS.maxSourceChars) {
    return `Kode terlalu panjang (maksimal ${CODE_LIMITS.maxSourceChars.toLocaleString("id-ID")} karakter).`;
  }
  return null;
}

async function withTempDir<T>(fn: (dir: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "rustbound-run-"));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

function toCheckFailure(workDir: string, source: string, result: ExecResult): CheckResult {
  const parsed = parseRustcDiagnostics(result.stderr, { userLineCount: countLines(source) });
  const generic = genericFailureMessage(result);
  if (generic) return { success: false, diagnostics: parsed.diagnostics, message: generic };
  return {
    success: false,
    diagnostics: parsed.diagnostics,
    message: parsed.errorCount === 0 ? "Kompilasi gagal tanpa diagnostik yang bisa ditampilkan." : undefined,
  };
}

/**
 * Mode check: kompilasi tanpa menjalankan program.
 * `lib` dipakai untuk aktivitas code-test yang hanya mendefinisikan fungsi tanpa `fn main`;
 * `bin` untuk program utuh yang memiliki `fn main`.
 */
export async function checkRust(source: string, mode: "bin" | "lib" = "bin"): Promise<CheckResult> {
  const invalid = validateSource(source);
  if (invalid) return { success: false, diagnostics: [], message: invalid };
  try {
    return await withTempDir(async (dir) => {
      const result = await compile(dir, source, mode === "lib" ? "check-lib" : "check");
      if (result.code === 0) {
        return { success: true, diagnostics: [] };
      }
      return toCheckFailure(dir, source, result);
    });
  } catch (error) {
    return { success: false, diagnostics: [], message: `Runner error: ${error instanceof Error ? error.message : "tidak diketahui"}` };
  }
}

const MAX_REPORTED_FAILED_CASES = 10;

function indent(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => (line.trim().length > 0 ? pad + line : line))
    .join("\n");
}

/** Mode test: menyisipkan hidden test di modul terpisah, mengompilasi, lalu menjalankan harness tes. */
export async function runHiddenTests(source: string, hiddenTests: string): Promise<TestResult> {
  const invalid = validateSource(source);
  if (invalid) return { success: false, diagnostics: [], message: invalid, testsPassed: 0, testsTotal: 0, failedCases: [] };
  const expectedTotal = Math.min((hiddenTests.match(/#\[test\]/g) ?? []).length, 1000);
  if (expectedTotal === 0) {
    return { success: false, diagnostics: [], message: "Aktivitas ini belum memiliki tes.", testsPassed: 0, testsTotal: 0, failedCases: [] };
  }
  if (expectedTotal > CODE_LIMITS.maxHiddenTests) {
    return { success: false, diagnostics: [], message: "Terlalu banyak kasus tes.", testsPassed: 0, testsTotal: expectedTotal, failedCases: [] };
  }

  const cleanSource = source.replace(/\r\n/g, "\n");
  const combined = `${cleanSource}\n\n#[cfg(test)]\nmod __rb_hidden_tests {\n    use super::*;\n\n${indent(hiddenTests, 4)}\n}\n`;

  try {
    return await withTempDir(async (dir) => {
      const compiled = await compile(dir, combined, "test");
      if (compiled.code !== 0) {
        const parsed = parseRustcDiagnostics(compiled.stderr, { userLineCount: countLines(cleanSource) });
        const generic = genericFailureMessage(compiled);
        if (generic) {
          return { success: false, diagnostics: parsed.diagnostics, message: generic, testsPassed: 0, testsTotal: expectedTotal, failedCases: [] };
        }
        const hasVisibleErrors = parsed.diagnostics.some((d) => d.severity === "error");
        let message: string | undefined;
        if (parsed.hiddenRegionError && !hasVisibleErrors) message = HIDDEN_REGION_MESSAGE;
        else if (parsed.hiddenRegionError) message = "Perbaiki error pada kodemu, lalu pastikan signature fungsi sesuai instruksi.";
        else if (!hasVisibleErrors) message = "Tes tidak dapat dikompilasi. Pastikan signature fungsi sesuai instruksi.";
        return {
          success: false,
          diagnostics: parsed.diagnostics.filter((d) => d.severity === "error" || d.severity === "warning"),
          message,
          testsPassed: 0,
          testsTotal: expectedTotal,
          failedCases: [],
        };
      }

      const ran = await runCompiled(dir, "test", ["--test-threads=1"], {
        timeoutMs: CODE_LIMITS.testTimeoutMs,
      });
      if (timedOutFailure(ran)) {
        return {
          success: false,
          diagnostics: [],
          message: ran.timedOut
            ? "Waktu eksekusi tes habis. Periksa kemungkinan infinite loop pada kodemu."
            : "Tes gagal dijalankan.",
          testsPassed: 0,
          testsTotal: expectedTotal,
          failedCases: [],
          timedOut: ran.timedOut,
        };
      }

      const output = `${ran.stdout}\n${ran.stderr}`;
      const regex = /^test __rb_hidden_tests::([A-Za-z0-9_]+) \.\.\. (ok|FAILED)/gm;
      let match: RegExpExecArray | null;
      let passed = 0;
      const failedCases: number[] = [];
      const seen = new Set<string>();
      while ((match = regex.exec(output)) !== null) {
        const name = match[1];
        if (seen.has(name)) continue;
        seen.add(name);
        if (match[2] === "ok") {
          passed += 1;
        } else {
          const num = /(\d+)$/.exec(name);
          failedCases.push(num ? Number(num[1]) : failedCases.length + 1);
        }
      }
      failedCases.sort((a, b) => a - b);
      const total = Math.max(expectedTotal, seen.size);
      const success = ran.code === 0 && failedCases.length === 0 && passed > 0;
      return {
        success,
        diagnostics: [],
        testsPassed: passed,
        testsTotal: total,
        failedCases: failedCases.slice(0, MAX_REPORTED_FAILED_CASES),
        message: success
          ? undefined
          : seen.size === 0
            ? "Tes tidak menghasilkan laporan yang bisa dibaca."
            : "Sebagian kasus tersembunyi belum lulus.",
      };
    });
  } catch (error) {
    return {
      success: false,
      diagnostics: [],
      message: `Runner error: ${error instanceof Error ? error.message : "tidak diketahui"}`,
      testsPassed: 0,
      testsTotal: expectedTotal,
      failedCases: [],
    };
  }
}

function timedOutFailure(result: ExecResult): boolean {
  return result.timedOut || Boolean(result.error);
}

/** Mode run: kompilasi program lengkap lalu jalankan untuk setiap kasus dengan stdin tertentu. */
export async function runProgram(
  source: string,
  examples: RunCaseInput[],
  hiddenCases: RunCaseInput[],
): Promise<RunResult> {
  const invalid = validateSource(source);
  if (invalid) return { success: false, diagnostics: [], message: invalid, cases: [] };
  const allCases: (RunCaseInput & { hidden: boolean })[] = [
    ...examples.map((c) => ({ ...c, hidden: false })),
    ...hiddenCases.map((c, i) => ({ ...c, hidden: true, name: c.name || `Kasus tersembunyi ${i + 1}` })),
  ];
  if (allCases.length > CODE_LIMITS.maxRunCases) {
    return { success: false, diagnostics: [], message: "Terlalu banyak kasus uji.", cases: [] };
  }

  try {
    return await withTempDir(async (dir) => {
      const compiled = await compile(dir, source.replace(/\r\n/g, "\n"), "bin");
      if (compiled.code !== 0) {
        const failure = toCheckFailure(dir, source, compiled);
        return { ...failure, cases: [] };
      }
      const cases: RunCaseResult[] = [];
      for (const testCase of allCases) {
        const ran = await runCompiled(dir, "bin", [], {
          stdin: testCase.stdin,
          timeoutMs: CODE_LIMITS.runTimeoutMs,
        });
        const hidden = testCase.hidden;
        if (ran.error) {
          const unavailable = compilerUnavailable(ran);
          const error = unavailable
            ? "Program tidak dapat dijalankan di server."
            : "Program tidak dapat dijalankan.";
          cases.push({ name: testCase.name, hidden, passed: false, error });
          if (unavailable) {
            return { success: false, diagnostics: [], message: unavailable, cases };
          }
          continue;
        }
        if (ran.timedOut) {
          cases.push({
            name: testCase.name,
            hidden,
            passed: false,
            error: ran.outputLimitExceeded
              ? "Program menghasilkan output terlalu banyak."
              : "Waktu habis—kemungkinan loop tak berujung atau program menunggu input.",
          });
          continue;
        }
        const actual = ran.stdout;
        const passed = ran.code === 0 && normalizeOutput(actual) === normalizeOutput(testCase.expectedStdout);
        if (hidden) {
          cases.push({ name: testCase.name, hidden, passed, ...(passed ? {} : { error: "Keluaran belum sesuai." }) });
        } else {
          cases.push({
            name: testCase.name,
            hidden,
            passed,
            expected: testCase.expectedStdout,
            actual: actual.length > 2000 ? `${actual.slice(0, 2000)}…` : actual,
            ...(ran.code !== 0 ? { error: `Program berhenti dengan kode keluar ${ran.code}.` } : {}),
          });
        }
      }
      const success = cases.length > 0 && cases.every((c) => c.passed);
      return { success, diagnostics: [], cases, message: success ? undefined : undefined };
    });
  } catch (error) {
    return { success: false, diagnostics: [], message: `Runner error: ${error instanceof Error ? error.message : "tidak diketahui"}`, cases: [] };
  }
}

export type RunnerAvailability = {
  backend: Backend;
  available: boolean;
  version?: string;
  message?: string;
};

/** Memeriksa apakah backend runner siap dipakai (dipanggil di halaman lab). */
export async function getRunnerAvailability(): Promise<RunnerAvailability> {
  const b = backend();
  try {
    const result =
      b === "docker"
        ? await execProcess("docker", ["version", "--format", "{{.Server.Version}}"], { timeoutMs: 4000 })
        : await execProcess(process.env.RUSTC || "rustc", ["--version"], { timeoutMs: 4000 });
    if (result.code === 0) {
      return { backend: b, available: true, version: result.stdout.trim() || undefined };
    }
    return { backend: b, available: false, message: genericFailureMessage(result) ?? "Runner tidak merespons." };
  } catch (error) {
    return { backend: b, available: false, message: error instanceof Error ? error.message : "Runner tidak tersedia." };
  }
}
