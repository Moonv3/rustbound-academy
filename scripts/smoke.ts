/**
 * Uji asap end-to-end terhadap server yang sedang berjalan.
 *
 * Pemakaian (disarankan dengan database memori agar tidak mengotori data asli):
 *   $env:PGLITE_DATA_DIR="memory://"; $env:PORT="3100"; npm run start
 *   npx tsx scripts/smoke.ts http://localhost:3100
 */
import { ACTIVITY_INDEX, LESSONS, getLessonById, getModules } from "../src/content/index";
import { activityXp, sanitizeActivity } from "../src/content/public";
import type { Activity, Lesson } from "../src/content/schema";

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "");
let passed = 0;

function check(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(`GAGAL: ${message}`);
  }
  passed += 1;
  console.log(`  ok  ${message}`);
}

function normalise(text: string): string {
  return text.replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
}

function firstWords(text: string, words = 6): string {
  return normalise(text).split(" ").slice(0, words).join(" ");
}

function correctSubmission(activity: Activity): Record<string, unknown> {
  switch (activity.kind) {
    case "quiz":
    case "prediction":
      return { choice: activity.correctIndex, ...(activity.kind === "prediction" ? { reason: "Alasan uji asap yang cukup panjang." } : {}) };
    case "parsons":
      return { order: activity.lines.map((_, i) => i) };
    case "code-test":
    case "code-run":
      return { source: activity.workedSolution };
    case "explain":
      return { text: "Ini adalah jawaban uji asap yang menjelaskan konsep dengan kata-kata sendiri secara cukup panjang. ".repeat(2) };
  }
}

function wrongSubmission(activity: Activity): Record<string, unknown> | null {
  if (activity.kind === "quiz" || activity.kind === "prediction") {
    return { choice: (activity.correctIndex + 1) % activity.options.length, reason: "Tebakan awal yang sengaja salah untuk uji asap." };
  }
  if (activity.kind === "parsons") {
    return { order: activity.lines.map((_, i) => i).reverse() };
  }
  return null;
}

// Uji asap membaca respons JSON dinamis; tipe longgar ini sengaja dipakai.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

class Client {
  cookie = "";
  async json(path: string, init: RequestInit = {}): Promise<{ status: number; body: Json }> {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...(this.cookie ? { cookie: this.cookie } : {}),
        ...(init.headers ?? {}),
      },
    });
    this.capture(res);
    let body: Json = {};
    try {
      body = (await res.json()) as Json;
    } catch {
      body = {};
    }
    return { status: res.status, body };
  }
  async page(path: string): Promise<{ status: number; html: string; location: string | null }> {
    const res = await fetch(`${BASE}${path}`, {
      redirect: "manual",
      headers: { ...(this.cookie ? { cookie: this.cookie } : {}) },
    });
    this.capture(res);
    const html = res.status === 200 ? await res.text() : "";
    return { status: res.status, html, location: res.headers.get("location") };
  }
  capture(res: Response) {
    const cookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
    for (const c of cookies) {
      const pair = c.split(";")[0];
      if (pair.startsWith("rb_session=")) {
        const value = pair.slice("rb_session=".length);
        this.cookie = value ? `rb_session=${value}` : "";
      }
    }
  }
}

async function submit(client: Client, activityId: string, payload: Record<string, unknown>) {
  return client.json(`/api/activities/${encodeURIComponent(activityId)}`, { method: "POST", body: JSON.stringify(payload) });
}

function activitiesOf(lesson: Lesson) {
  return lesson.activities.map((a) => ACTIVITY_INDEX.get(a.id)!.activity);
}

async function main() {
  const health = await fetch(`${BASE}/`).then((r) => r.status);
  if (health !== 200) throw new Error(`Server tidak merespons di ${BASE} (status ${health}). Jalankan server lebih dulu.`);

  const client = new Client();
  const email = `smoke+${Date.now()}@example.com`;
  const password = "RahasiaSmoke123!";
  const displayName = "Kael Uji";

  console.log("\n[1] Pendaftaran & halaman akademi");
  {
    const reg = await client.json("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, displayName }) });
    check(reg.status === 200 && reg.body.ok === true, "register berhasil");
    check(client.cookie.startsWith("rb_session="), "cookie sesi HttpOnly dipasang");
    const dup = await new Client().json("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password, displayName }) });
    check(dup.status === 409, "email ganda ditolak 409");

    for (const path of ["/dashboard", "/kurikulum", "/skill-map", "/review", "/profil"]) {
      const page = await client.page(path);
      check(page.status === 200 && page.html.length > 5000, `GET ${path} → 200`);
    }
    const modules = getModules();
    check(modules.length === 16, "16 modul terdaftar (M0–M15)");
    for (const mod of modules) {
      const page = await client.page(`/modul/${mod.id}`);
      check(page.status === 200 && page.html.length > 5000, `GET /modul/${mod.id} → 200`);
    }
    check(LESSONS.length === 19, "19 pelajaran terdaftar");
    for (const lesson of LESSONS) {
      const page = await client.page(`/pelajaran/${lesson.contentId}`);
      check(page.status === 200 && page.html.length > 5000, `GET /pelajaran/${lesson.contentId} → 200`);
    }
    const noLesson = await client.page("/pelajaran/tidak-ada");
    check(noLesson.status === 404, "pelajaran tak dikenal → 404");

    const anon = await new Client().page("/dashboard");
    check(anon.status === 307 || anon.status === 302, "dashboard tanpa sesi dialihkan ke /masuk");
    check((anon.location ?? "").includes("/masuk"), "pengalihan menuju /masuk");
  }

  console.log("\n[2] Kebocoran jawaban di HTML pelajaran");
  {
    const lesson = getLessonById("m0-dunia-digital")!;
    const page = await client.page("/pelajaran/m0-dunia-digital");
    const flat = normalise(page.html);
    for (const activity of lesson.activities) {
      if (activity.kind === "code-test" || activity.kind === "code-run") {
        check(!flat.includes(firstWords(activity.workedSolution, 5)), `workedSolution ${activity.id} tidak bocor`);
        check(!page.html.includes("__rb_hidden_tests"), "nama modul tes tersembunyi tidak muncul di HTML");
      } else if (activity.kind === "parsons") {
        const shuffled = sanitizeActivity(activity);
        check(!flat.includes(`"order"`) && !page.html.includes("correctIndex"), "kunci jawaban tidak dikirim ke browser");
        check(shuffled.kind === "parsons" && shuffled.blocks.length === activity.lines.length, "blok Parsons tetap lengkap setelah diacak");
      } else if (activity.kind === "quiz" || activity.kind === "prediction") {
        check(!flat.includes(firstWords(activity.explanation, 12)), `penjelasan ${activity.id} tidak bocor`);
        if (activity.optionFeedback) {
          const leakedFeedback = activity.optionFeedback.filter((f) => f.length > 20 && flat.includes(firstWords(f, 10)));
          check(leakedFeedback.length === 0, `umpan balik per opsi ${activity.id} tidak bocor`);
        }
      }
    }
    const m2 = getLessonById("m2-kontak-pertama-rust")!;
    const page2 = await client.page("/pelajaran/m2-kontak-pertama-rust");
    const codeRun = m2.activities.find((a) => a.kind === "code-run")!;
    if (codeRun.kind === "code-run") {
      check(!page2.html.includes(codeRun.hiddenCases[0].expectedStdout.trim().slice(0, 12)) || codeRun.examples.some((e) => e.expectedStdout.includes(codeRun.hiddenCases[0].expectedStdout.trim().slice(0, 12))), "keluaran kasus tersembunyi tidak bocor");
      check(!page2.html.includes(firstWords(codeRun.workedSolution, 5)), "solusi code-run tidak bocor");
    }
  }

  console.log("\n[3] Alur pelajaran M0: pra-cek, salah lalu benar, idempotensi, mastery, refleksi");
  const m0 = getLessonById("m0-dunia-digital")!;
  const expectedM0Xp = activitiesOf(m0)
    .filter((a) => a.stage !== "precheck")
    .reduce((sum, a) => sum + activityXp(a), 0);
  {
    const progress = await client.json("/api/lessons/m0-dunia-digital/progress", { method: "POST", body: JSON.stringify({ lastStep: 4 }) });
    check(progress.body.ok === true, "menyimpan posisi langkah tanpa XP");

    const early = await client.json("/api/lessons/m0-dunia-digital/reflection", {
      method: "POST",
      body: JSON.stringify({ text: "Refleksi awal: aku memahami bahwa program harus diterjemahkan sebelum dijalankan oleh komputer." }),
    });
    check(early.status === 200 && early.body.completed === false && early.body.xpAwarded === 0, "refleksi sebelum mastery tidak menuntaskan pelajaran");
    check(Array.isArray(early.body.missingMastery) && early.body.missingMastery.length === 2, "daftar mastery yang belum lulus dikembalikan");

    const short = await client.json("/api/lessons/m0-dunia-digital/reflection", { method: "POST", body: JSON.stringify({ text: "pendek" }) });
    check(short.status === 400 && short.body.code === "TOO_SHORT", "refleksi terlalu pendek ditolak");

    for (const activity of m0.activities) {
      if (activity.stage === "mastery") continue;
      if (activity.kind === "quiz" && activity.stage === "investigate") {
        const wrong = wrongSubmission(activity)!;
        const failed = await submit(client, activity.id, wrong);
        check(failed.status === 200 && failed.body.passed === false && failed.body.xpAwarded === 0, `jawaban salah ${activity.id} dicatat tanpa XP`);
        check(typeof failed.body.explanation === "string" && failed.body.explanation.length > 0, "umpan balik diberikan untuk jawaban salah");
      }
      const res = await submit(client, activity.id, correctSubmission(activity));
      const expected = activity.stage === "precheck" ? 0 : activityXp(activity);
      check(res.status === 200 && res.body.passed === true, `${activity.kind} ${activity.id} lulus`);
      check(res.body.xpAwarded === expected, `XP ${activity.id} = ${expected} (didapat ${res.body.xpAwarded})`);
      if (activity.stage === "precheck") check(res.body.xpAwarded === 0, "pra-cek tidak memberi XP");
    }

    const repeated = await submit(client, m0.activities.find((a) => a.stage === "modify")!.id, correctSubmission(m0.activities.find((a) => a.stage === "modify")!));
    check(repeated.body.passed === true && repeated.body.xpAwarded === 0 && repeated.body.alreadyCompleted === true, "mengulang aktivitas yang sudah selesai tidak memberi XP lagi");

    const mastery = m0.activities.filter((a) => a.stage === "mastery");
    const firstMastery = mastery[0];
    if (firstMastery.kind === "prediction") {
      const noReason = await submit(client, firstMastery.id, { choice: firstMastery.correctIndex });
      check(noReason.status === 400 && noReason.body.code === "REASON_REQUIRED", "prediksi tanpa alasan ditolak");
    }
    for (const activity of mastery) {
      const res = await submit(client, activity.id, correctSubmission(activity));
      check(res.status === 200 && res.body.passed === true && res.body.xpAwarded === activityXp(activity), `mastery ${activity.id} lulus dan memberi ${activityXp(activity)} XP`);
    }

    const reflectionText = "Refleksi akhir: aku sekarang paham bahwa source code harus dikompilasi menjadi executable sebelum dijalankan, dan bahwa kesalahan adalah bagian dari proses belajar.";
    const done = await client.json("/api/lessons/m0-dunia-digital/reflection", { method: "POST", body: JSON.stringify({ text: reflectionText }) });
    check(done.status === 200 && done.body.completed === true && done.body.xpAwarded === 12, "refleksi menuntaskan pelajaran dan memberi 12 XP");
    check(typeof done.body.nextReviewAt === "string" && new Date(done.body.nextReviewAt).getTime() > Date.now(), "review pertama dijadwalkan di masa depan");
    const updated = await client.json("/api/lessons/m0-dunia-digital/reflection", { method: "POST", body: JSON.stringify({ text: `${reflectionText} Diperbarui.` }) });
    check(updated.body.completed === true && updated.body.xpAwarded === 0, "memperbarui refleksi tidak memberi XP lagi");
  }

  console.log("\n[4] Ekspor data & verifikasi buku besar XP");
  {
    const res = await fetch(`${BASE}/api/export`, { headers: { cookie: client.cookie } });
    check(res.status === 200 && (res.headers.get("content-disposition") ?? "").includes("attachment"), "ekspor JSON dapat diunduh");
    const data = (await res.json()) as Json;
    const xpSum = (data.xpTransactions as Json[]).reduce((sum, t) => sum + Number(t.amount), 0);
    check(xpSum === expectedM0Xp + 12, `total XP = ${xpSum} sesuai bukti (aktivitas M0 + refleksi)`);
    const progress = (data.lessonProgress as Json[]).find((p) => p.lessonId === "m0-dunia-digital");
    check(progress?.status === "completed", "progres M0 tercatat completed");
    const reviews = data.reviewSchedules as Json[];
    check(reviews.length === m0.reviews.length, `${reviews.length} jadwal review dibuat (sesuai ${m0.reviews.length} konsep)`);
    const allFuture = reviews.every((r) => new Date(r.dueAt).getTime() > Date.now());
    check(allFuture, "semua review jatuh tempo di masa depan (+1 hari)");
    const masteryRecords = data.masteryRecords as Json[];
    check(masteryRecords.length === m0.objectives.length && masteryRecords.every((m) => m.level === 4), "semua tujuan M0 berada di level 4");
    const attempts = data.activityAttempts as Json[];
    check(attempts.some((a) => a.passed === false), "percobaan gagal tersimpan sebagai riwayat");
    const badges = (data.achievements as Json[]).map((b) => b.badgeId);
    check(badges.includes("langkah-pertama") && badges.includes("mastery-pertama") && badges.includes("refleksi-pertama"), "lencana bukti pertama diberikan");
    const keys = (data.xpTransactions as Json[]).map((t) => t.idempotencyKey);
    check(new Set(keys).size === keys.length, "tidak ada transaksi XP ganda");
  }

  console.log("\n[5] Solusi contoh menghanguskan XP (pelajaran M1)");
  const m1 = getLessonById("m1-logika-sebelum-sintaks")!;
  {
    const quiz = m1.activities.find((a) => a.kind === "quiz" && a.stage !== "precheck" && a.stage !== "mastery")!;
    const reveal = await client.json(`/api/activities/${quiz.id}/solution`, { method: "POST" });
    check(reveal.status === 200 && reveal.body.ok === true && typeof reveal.body.solution === "string", "solusi contoh dapat dibuka");
    check(reveal.body.xpForfeited === true, "pembukaan solusi sebelum selesai menandai XP hangus");
    const res = await submit(client, quiz.id, correctSubmission(quiz));
    check(res.body.passed === true && res.body.xpAwarded === 0, "menjawab benar setelah membuka solusi tidak memberi XP");
    const explain = m1.activities.find((a) => a.kind === "explain")!;
    if (explain.kind === "explain") {
      const tooShort = await submit(client, explain.id, { text: "terlalu singkat" });
      check(tooShort.status === 400 && tooShort.body.code === "TOO_SHORT", "jawaban explain terlalu pendek ditolak");
      const ok = await submit(client, explain.id, correctSubmission(explain));
      check(ok.body.passed === true && ok.body.xpAwarded === activityXp(explain), "jawaban explain yang cukup panjang diterima sebagai bukti");
    }
  }

  console.log("\n[6] Runner Rust: periksa kompilasi, tes tersembunyi, dan program utuh");
  {
    const m3 = getLessonById("m3-nilai-dan-tipe")!;
    const codeTest = m3.activities.find((a) => a.kind === "code-test")!;
    if (codeTest.kind === "code-test") {
      const checkRes = await client.json("/api/runner", { method: "POST", body: JSON.stringify({ source: codeTest.starterCode, mode: "lib" }) });
      check(checkRes.status === 200 && checkRes.body.ok === true && checkRes.body.result?.success === true, "POST /api/runner mode lib memeriksa code-test tanpa fn main");
      const badMode = await client.json("/api/runner", { method: "POST", body: JSON.stringify({ source: codeTest.starterCode, mode: "bukan-mode" }) });
      check(badMode.status === 400, "mode pemeriksaan tidak dikenal ditolak 400");
      const res = await submit(client, codeTest.id, { source: codeTest.workedSolution });
      check(res.status === 200 && res.body.passed === true, `tes tersembunyi ${codeTest.id} lulus dengan solusi contoh`);
      check(res.body.tests?.total >= 1 && res.body.tests?.passed === res.body.tests?.total, `${res.body.tests?.passed}/${res.body.tests?.total} tes lulus`);
      check(res.body.xpAwarded === activityXp(codeTest), `code-test memberi ${activityXp(codeTest)} XP`);
    }

    const m2 = getLessonById("m2-kontak-pertama-rust")!;
    const codeRun = m2.activities.find((a) => a.kind === "code-run")!;
    if (codeRun.kind === "code-run") {
      const res = await submit(client, codeRun.id, { source: codeRun.workedSolution });
      check(res.status === 200 && res.body.passed === true, `program utuh ${codeRun.id} memberi keluaran sesuai`);
      const cases = res.body.runCases as Json[];
      check(Array.isArray(cases) && cases.length === codeRun.examples.length + codeRun.hiddenCases.length, "semua kasus (publik + tersembunyi) dijalankan");
      const hidden = cases.filter((c) => c.hidden === true);
      check(hidden.length === codeRun.hiddenCases.length && hidden.every((c) => c.passed === true && !("expected" in c) && !("actual" in c)), "kasus tersembunyi tidak membocorkan keluaran yang diharapkan");
      check(cases.filter((c) => !c.hidden).every((c) => typeof c.expected === "string"), "kasus publik menampilkan keluaran yang diharapkan");

      const wrongSource = codeRun.workedSolution.replace("fn main()", "fn main() /* uji */").replace(/^(\s*)(println!|print!)/m, "$1// $2");
      const wrong = await submit(client, codeRun.id, { source: wrongSource });
      check(wrong.body.passed === false || wrong.body.diagnostics?.length > 0, "program yang salah tidak lulus");
    }
  }

  console.log("\n[7] Mentor, preferensi, halaman dinamis");
  {
    const mentor = await client.json("/api/mentor", {
      method: "POST",
      body: JSON.stringify({ lessonId: "m0-dunia-digital", activityId: m0.activities[0].id, message: "Aku bingung, mulai dari mana?", hintsRevealed: 0 }),
    });
    check(mentor.status === 200 && mentor.body.ok === true && typeof mentor.body.reply === "string" && mentor.body.reply.length > 10, "mentor menjawab (mode statis/AI)");
    check(mentor.body.mode === "ai" || mentor.body.mode === "static", "mode mentor dilaporkan");

    const unknownLesson = await client.json("/api/mentor", { method: "POST", body: JSON.stringify({ lessonId: "tidak-ada", message: "Halo mentor" }) });
    check(unknownLesson.status === 404, "mentor menolak pelajaran tak dikenal");

    const prefs = await client.json("/api/prefs", { method: "PATCH", body: JSON.stringify({ focusMode: true, fontScale: "besar", showTranscripts: true }) });
    check(prefs.body.ok === true && prefs.body.prefs.focusMode === true && prefs.body.prefs.fontScale === "besar" && prefs.body.prefs.showTranscripts === true, "preferensi tersimpan");

    const dash = await client.page("/dashboard");
    check(dash.status === 200 && dash.html.includes("Kael Uji"), "dashboard memuat nama pengguna");
    const skill = await client.page("/skill-map");
    check(skill.status === 200 && skill.html.includes("Menguasai + refleksi"), "peta skill menampilkan level mastery");
    const lessonPage = await client.page("/pelajaran/m0-dunia-digital");
    check(lessonPage.status === 200 && lessonPage.html.includes("Pelajaran tuntas"), "pelajaran M0 tampil tuntas setelah refleksi");
  }

  console.log("\n[8] Keluar, masuk kembali, dan penghapusan akun");
  {
    const out = await client.json("/api/auth/logout", { method: "POST" });
    check(out.body.ok === true, "logout berhasil");
    const oldCookie = new Client();
    oldCookie.cookie = client.cookie;
    const badLogin = await new Client().json("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password: "salah-sekali" }) });
    check(badLogin.status === 401, "kata sandi salah ditolak 401");
    const login = await client.json("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    check(login.status === 200 && login.body.ok === true, "login ulang berhasil");
    const del = await client.json("/api/account", { method: "DELETE" });
    check(del.status === 200 && del.body.ok === true, "akun dihapus");
    const after = await client.page("/dashboard");
    check(after.status === 307 || after.status === 302, "sesi tidak berlaku setelah penghapusan");
    const exportAfter = await client.json("/api/export");
    check(exportAfter.status === 401, "ekspor ditolak setelah akun dihapus");
    const loginAfter = await new Client().json("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    check(loginAfter.status === 401, "akun yang dihapus tidak bisa masuk lagi");
  }

  console.log(`\nSEMUA UJI ASAP LULUS (${passed} pemeriksaan).`);
}

main().catch((error) => {
  console.error(`\n${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
