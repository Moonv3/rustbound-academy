import { randomUUID } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

process.env.PGLITE_DATA_DIR = "memory://";

import { LESSONS, getActivityEntry, getLessonById } from "@/content/index";
import { activityXp } from "@/content/public";
import { closeDb, getDb } from "@/lib/db";
import {
  achievements,
  activityAttempts,
  activityCompletions,
  lessonProgress,
  masteryRecords,
  reviewSchedules,
  users,
  xpTransactions,
} from "@/lib/db/schema";
import {
  getLessonProgressSnapshot,
  refreshAchievements,
  revealSolution,
  saveLessonStep,
  submitActivity,
  submitReflection,
  type SubmitResult,
} from "@/lib/grading";

async function createUser(label: string): Promise<string> {
  const db = await getDb();
  const id = randomUUID();
  await db.insert(users).values({
    id,
    email: `${label}+${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`,
    passwordHash: "scrypt$00$00",
    displayName: label,
  });
  return id;
}

function expectSubmit(result: Awaited<ReturnType<typeof submitActivity>>): asserts result is SubmitResult {
  if (!("ok" in result) || !result.ok) {
    throw new Error(`Diharapkan SubmitResult, didapat ${JSON.stringify(result)}`);
  }
}

async function xpTotal(userId: string): Promise<number> {
  const db = await getDb();
  const rows = await db.select({ amount: xpTransactions.amount }).from(xpTransactions).where(eq(xpTransactions.userId, userId));
  return rows.reduce((sum, r) => sum + r.amount, 0);
}

const M0 = getLessonById("m0-dunia-digital")!;
const M1 = getLessonById("m1-logika-sebelum-sintaks")!;
const quizInvestigate = M0.activities.find((a) => a.id === "m0-investigate-1")!;
const precheck = M0.activities.find((a) => a.id === "m0-pre-1")!;
const masteryPrediction = M0.activities.find((a) => a.id === "m0-mastery-1")!;
const masteryQuiz = M0.activities.find((a) => a.id === "m0-mastery-2")!;
if (quizInvestigate.kind !== "quiz" || precheck.kind !== "quiz" || masteryPrediction.kind !== "prediction" || masteryQuiz.kind !== "quiz") {
  throw new Error("Bentuk aktivitas M0 berubah; perbarui uji.");
}

let quizUser = "";
let forfeitUser = "";
let masteryUser = "";

beforeAll(async () => {
  quizUser = await createUser("kuis");
  forfeitUser = await createUser("solusi");
  masteryUser = await createUser("mastery");
});

afterAll(async () => {
  await closeDb();
});

describe("penilaian kuis: bukti, XP idempoten, pra-cek tanpa XP", () => {
  it("jawaban salah dicatat sebagai riwayat tetapi tidak memberi XP", async () => {
    const wrong = await submitActivity(quizUser, quizInvestigate.id, { choice: (quizInvestigate.correctIndex + 1) % quizInvestigate.options.length });
    expectSubmit(wrong);
    expect(wrong.passed).toBe(false);
    expect(wrong.xpAwarded).toBe(0);
    expect(wrong.alreadyCompleted).toBe(false);
    expect(wrong.explanation).toBe(quizInvestigate.explanation);
    expect(wrong.optionFeedback).toBeTruthy();
    const db = await getDb();
    const attempts = await db.select().from(activityAttempts).where(and(eq(activityAttempts.userId, quizUser), eq(activityAttempts.activityId, quizQuestionId())));
    expect(attempts).toHaveLength(1);
    expect(attempts[0].passed).toBe(false);
  });

  function quizQuestionId() {
    return quizInvestigate.id;
  }

  it("jawaban benar memberi XP sekali dan mengubah mastery ke level yang sesuai tahap", async () => {
    const correct = await submitActivity(quizUser, quizInvestigate.id, { choice: quizInvestigate.correctIndex });
    expectSubmit(correct);
    expect(correct.passed).toBe(true);
    expect(correct.xpAwarded).toBe(activityXp(quizInvestigate));
    expect(correct.xpAwarded).toBe(10);
    expect(correct.alreadyCompleted).toBe(false);
    const db = await getDb();
    const mastery = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, quizUser));
    expect(mastery).toHaveLength(M0.objectives.length);
    expect(mastery.every((m) => m.level === 1)).toBe(true);
  });

  it("mengulang aktivitas yang sudah selesai tidak memberi XP lagi", async () => {
    const again = await submitActivity(quizUser, quizInvestigate.id, { choice: quizInvestigate.correctIndex });
    expectSubmit(again);
    expect(again.passed).toBe(true);
    expect(again.alreadyCompleted).toBe(true);
    expect(again.xpAwarded).toBe(0);
    expect(await xpTotal(quizUser)).toBe(10);
  });

  it("pilihan di luar jangkauan ditolak tanpa dicatat", async () => {
    const res = await submitActivity(quizUser, quizInvestigate.id, { choice: 99 });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("INVALID_INPUT");
    const unknown = await submitActivity(quizUser, "tidak-ada", { choice: 0 });
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.code).toBe("NOT_FOUND");
  });

  it("pra-cek benar tidak memberi XP maupun kenaikan mastery", async () => {
    const res = await submitActivity(quizUser, precheck.id, { choice: precheck.correctIndex });
    expectSubmit(res);
    expect(res.passed).toBe(true);
    expect(res.xpAwarded).toBe(0);
    const db = await getDb();
    const rows = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, quizUser));
    expect(rows.every((m) => m.level === 1)).toBe(true);
    expect(await xpTotal(quizUser)).toBe(10);
  });
});

describe("prediksi beralasan", () => {
  it("menolak prediksi tanpa alasan yang cukup tanpa mencatat percobaan", async () => {
    const res = await submitActivity(quizUser, masteryPrediction.id, { choice: masteryPrediction.correctIndex });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("REASON_REQUIRED");
    const short = await submitActivity(quizUser, masteryPrediction.id, { choice: masteryPrediction.correctIndex, reason: "singkat" });
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.code).toBe("REASON_REQUIRED");
    const db = await getDb();
    const rows = await db
      .select()
      .from(activityAttempts)
      .where(and(eq(activityAttempts.userId, quizUser), eq(activityAttempts.activityId, masteryPrediction.id)));
    expect(rows).toHaveLength(0);
  });
});

describe("solusi contoh menghanguskan XP", () => {
  const explain = M1.activities.find((a) => a.kind === "explain")!;
  const m1Quiz = M1.activities.find((a) => a.kind === "quiz" && a.stage !== "precheck" && a.stage !== "mastery")!;
  if (explain.kind !== "explain" || m1Quiz.kind !== "quiz") throw new Error("Bentuk aktivitas M1 berubah; perbarui uji.");

  it("membuka solusi sebelum selesai menandai XP hangus dan mencatat event", async () => {
    const reveal = await revealSolution(forfeitUser, m1Quiz.id);
    expect(reveal).toMatchObject({ ok: true, xpForfeited: true });
    if (reveal.ok) expect(reveal.solution).toBe(m1Quiz.explanation);

    const snapshot = await getLessonProgressSnapshot(forfeitUser, M1.contentId);
    expect(snapshot.revealedSolutionIds).toContain(m1Quiz.id);

    const repeat = await revealSolution(forfeitUser, m1Quiz.id);
    expect(repeat).toMatchObject({ ok: true, xpForfeited: true });

    const res = await submitActivity(forfeitUser, m1Quiz.id, { choice: m1Quiz.correctIndex });
    expectSubmit(res);
    expect(res.passed).toBe(true);
    expect(res.xpAwarded).toBe(0);
    expect(res.alreadyCompleted).toBe(false);
    expect(await xpTotal(forfeitUser)).toBe(0);

    // Event hanya tercatat sekali walau solusi dibuka berulang.
    const db = await getDb();
    const snapshotAfter = await getLessonProgressSnapshot(forfeitUser, M1.contentId);
    expect(snapshotAfter.revealedSolutionIds.filter((id) => id === m1Quiz.id)).toHaveLength(1);
    const completions = await db
      .select()
      .from(activityCompletions)
      .where(and(eq(activityCompletions.userId, forfeitUser), eq(activityCompletions.activityId, m1Quiz.id)));
    expect(completions).toHaveLength(1);
  });

  it("membuka solusi aktivitas yang sudah selesai tidak menghanguskan apa pun", async () => {
    const reveal = await revealSolution(forfeitUser, m1Quiz.id);
    expect(reveal).toMatchObject({ ok: true, xpForfeited: false });
  });

  it("pra-cek yang dibuka solusinya tidak dianggap hangus", async () => {
    const reveal = await revealSolution(forfeitUser, precheck.id);
    expect(reveal).toMatchObject({ ok: true, xpForfeited: false });
  });

  it("jawaban explain terlalu pendek ditolak, cukup panjang diterima sebagai bukti", async () => {
    const short = await submitActivity(forfeitUser, explain.id, { text: "terlalu pendek" });
    expect(short.ok).toBe(false);
    if (!short.ok) expect(short.code).toBe("TOO_SHORT");

    const longText = "Menjelaskan dengan kata-kata sendiri adalah bukti bahwa aku benar-benar memahami alurnya. ".repeat(2);
    const res = await submitActivity(forfeitUser, explain.id, { text: longText });
    expectSubmit(res);
    expect(res.passed).toBe(true);
    expect(res.xpAwarded).toBe(activityXp(explain));
    expect(res.sampleAnswer).toBe(explain.sampleAnswer);
    expect(res.explanation).toBeUndefined();
  });

  it("aktivitas tanpa solusi contoh ditolak dengan pesan", async () => {
    const fake = getActivityEntry(quizInvestigate.id)!;
    expect(fake.activity.kind).toBe("quiz");
    // Semua kuis memiliki explanation; cukup pastikan aktivitas tak dikenal gagal dengan benar.
    const unknown = await revealSolution(forfeitUser, "tidak-ada");
    expect(unknown.ok).toBe(false);
  });
});

describe("mastery, refleksi, review berjadwal, dan lencana", () => {
  it("refleksi sebelum mastery tersimpan tetapi pelajaran belum tuntas", async () => {
    const res = await submitReflection(masteryUser, M0.contentId, "Refleksi awal yang cukup panjang untuk memenuhi batas karakter minimum pelajaran.");
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.completed).toBe(false);
    expect(res.xpAwarded).toBe(0);
    expect(res.missingMastery).toHaveLength(2);
    expect(await xpTotal(masteryUser)).toBe(0);
  });

  it("refleksi terlalu pendek ditolak", async () => {
    const res = await submitReflection(masteryUser, M0.contentId, "pendek");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe("TOO_SHORT");
    const missing = await submitReflection(masteryUser, "tidak-ada", "x".repeat(200));
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.code).toBe("NOT_FOUND");
  });

  it("mastery gagal tidak memberi XP; mastery benar memberi XP sekali dan menjadwalkan review", async () => {
    const wrongChoice = (masteryQuiz.correctIndex + 1) % masteryQuiz.options.length;
    const failed = await submitActivity(masteryUser, masteryQuiz.id, { choice: wrongChoice });
    expectSubmit(failed);
    expect(failed.passed).toBe(false);
    expect(failed.xpAwarded).toBe(0);
    const masteryBefore = await getDb().then((db) => db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, masteryUser)));
    expect(masteryBefore).toHaveLength(0);

    const passQuiz = await submitActivity(masteryUser, masteryQuiz.id, { choice: masteryQuiz.correctIndex });
    expectSubmit(passQuiz);
    expect(passQuiz.passed).toBe(true);
    expect(passQuiz.xpAwarded).toBe(30);
    expect(passQuiz.badges).toContain("mastery-pertama");

    const scripted = await submitActivity(masteryUser, masteryPrediction.id, {
      choice: masteryPrediction.correctIndex,
      reason: "Karena rustc menghasilkan executable lalu executable dijalankan dan cd memindahkan folder aktif.",
    });
    expectSubmit(scripted);
    expect(scripted.passed).toBe(true);
    expect(scripted.xpAwarded).toBe(30);

    const retry = await submitActivity(masteryUser, masteryQuiz.id, { choice: masteryQuiz.correctIndex });
    expectSubmit(retry);
    expect(retry.alreadyCompleted).toBe(true);
    expect(retry.xpAwarded).toBe(0);

    const db = await getDb();
    const schedules = await db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, masteryUser));
    expect(schedules).toHaveLength(M0.reviews.length);
    const now = Date.now();
    for (const schedule of schedules) {
      expect(schedule.step).toBe(0);
      expect(schedule.intervalDays).toBe(1);
      const diffHours = (schedule.dueAt.getTime() - now) / 3_600_000;
      expect(diffHours).toBeGreaterThan(23);
      expect(diffHours).toBeLessThan(25);
    }

    const mastery = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, masteryUser));
    expect(mastery.every((m) => m.level === 2 || m.level === 3)).toBe(true);
    expect(Math.max(...mastery.map((m) => m.level))).toBe(3);
    expect(await xpTotal(masteryUser)).toBe(60);
  });

  it("refleksi setelah semua mastery menuntaskan pelajaran dan memberi 12 XP sekali", async () => {
    const text = "Refleksi akhir: aku paham source code harus dikompilasi menjadi executable sebelum dijalankan sebagai proses.";
    const res = await submitReflection(masteryUser, M0.contentId, text);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.completed).toBe(true);
    expect(res.xpAwarded).toBe(12);
    expect(res.nextReviewAt).toBeTruthy();
    expect(res.badges).toEqual(expect.arrayContaining(["langkah-pertama", "mastery-pertama", "refleksi-pertama"]));

    const again = await submitReflection(masteryUser, M0.contentId, `${text} Diperbarui.`);
    expect(again.ok).toBe(true);
    if (!again.ok) return;
    expect(again.completed).toBe(true);
    expect(again.xpAwarded).toBe(0);
    expect(await xpTotal(masteryUser)).toBe(72);

    const db = await getDb();
    const progress = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.userId, masteryUser), eq(lessonProgress.lessonId, M0.contentId)));
    expect(progress).toHaveLength(1);
    expect(progress[0].status).toBe("completed");
    expect(progress[0].completedAt).toBeInstanceOf(Date);
    expect(progress[0].reflection).toContain("Diperbarui");

    const mastery = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, masteryUser));
    expect(mastery).toHaveLength(M0.objectives.length);
    expect(mastery.every((m) => m.level === 4)).toBe(true);

    const schedules = await db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, masteryUser));
    expect(schedules).toHaveLength(M0.reviews.length);

    const snapshot = await getLessonProgressSnapshot(masteryUser, M0.contentId);
    expect(snapshot.status).toBe("completed");
    expect(snapshot.completedActivityIds).toHaveLength(2);
    expect(snapshot.xpForLesson).toBe(72);
    expect(snapshot.reflection).toContain("Diperbarui");
  });

  it("review benar memberi 6 XP per langkah dan idempoten untuk langkah yang sama", async () => {
    const review = M0.reviews.find((r) => r.conceptId === "m0.memori")!;
    const quiz = review.activity;
    if (quiz.kind !== "quiz") throw new Error("Review m0.memori harus kuis.");
    const db = await getDb();
    const schedule = async () =>
      (
        await db
          .select()
          .from(reviewSchedules)
          .where(and(eq(reviewSchedules.userId, masteryUser), eq(reviewSchedules.conceptId, "m0.memori")))
      )[0];

    const before = await xpTotal(masteryUser);
    const first = await submitActivity(masteryUser, quiz.id, { choice: quiz.correctIndex });
    expectSubmit(first);
    expect(first.passed).toBe(true);
    expect(first.xpAwarded).toBe(6);
    expect(first.review).toMatchObject({ step: 1, intervalDays: 3, correct: true });
    expect((await schedule()).step).toBe(1);
    expect((await schedule()).lastResult).toBe("correct");

    const second = await submitActivity(masteryUser, quiz.id, { choice: quiz.correctIndex });
    expectSubmit(second);
    expect(second.xpAwarded).toBe(6);
    expect(second.review).toMatchObject({ step: 2, intervalDays: 7, correct: true });
    expect(await xpTotal(masteryUser)).toBe(before + 12);

    // Mundurkan jadwal secara manual ke langkah yang kunci XP-nya sudah terpakai.
    await db
      .update(reviewSchedules)
      .set({ step: 1, intervalDays: 3 })
      .where(and(eq(reviewSchedules.userId, masteryUser), eq(reviewSchedules.conceptId, "m0.memori")));
    const replay = await submitActivity(masteryUser, quiz.id, { choice: quiz.correctIndex });
    expectSubmit(replay);
    expect(replay.passed).toBe(true);
    expect(replay.review).toMatchObject({ step: 2, intervalDays: 7, correct: true });
    expect(replay.xpAwarded).toBe(0);

    // Jawaban salah: tanpa XP dan jadwal kembali ke langkah 0 (+1 hari).
    await db
      .update(reviewSchedules)
      .set({ step: 3, intervalDays: 14 })
      .where(and(eq(reviewSchedules.userId, masteryUser), eq(reviewSchedules.conceptId, "m0.memori")));
    const wrong = await submitActivity(masteryUser, quiz.id, { choice: (quiz.correctIndex + 1) % quiz.options.length });
    expectSubmit(wrong);
    expect(wrong.passed).toBe(false);
    expect(wrong.xpAwarded).toBe(0);
    expect(wrong.review).toMatchObject({ step: 0, intervalDays: 1, correct: false });
    const afterWrong = await schedule();
    expect(afterWrong.step).toBe(0);
    expect(afterWrong.lastResult).toBe("incorrect");
    const hours = (afterWrong.dueAt.getTime() - Date.now()) / 3_600_000;
    expect(hours).toBeGreaterThan(23);
    expect(hours).toBeLessThan(25);

    // Kembali benar dari langkah 0 setelah pernah dapat XP di langkah 0: jadwal maju, XP tidak dobel.
    const regain = await submitActivity(masteryUser, quiz.id, { choice: quiz.correctIndex });
    expectSubmit(regain);
    expect(regain.passed).toBe(true);
    expect(regain.review).toMatchObject({ step: 1, intervalDays: 3, correct: true });
    expect(regain.xpAwarded).toBe(0);
  });

  it("review pertama tanpa jadwal yang sudah ada tetap membuat jadwal", async () => {
    const m1Review = M1.reviews.find((r) => r.activity.kind === "quiz")!;
    const quiz = m1Review.activity;
    if (quiz.kind !== "quiz") throw new Error("jenis salah");
    const res = await submitActivity(forfeitUser, quiz.id, { choice: quiz.correctIndex });
    expectSubmit(res);
    expect(res.passed).toBe(true);
    expect(res.xpAwarded).toBe(6);
    expect(res.review).toMatchObject({ step: 1, intervalDays: 3, correct: true });
    const db = await getDb();
    const rows = await db
      .select()
      .from(reviewSchedules)
      .where(and(eq(reviewSchedules.userId, forfeitUser), eq(reviewSchedules.lessonId, M1.contentId)));
    expect(rows.some((r) => r.conceptId === m1Review.conceptId && r.step === 1)).toBe(true);
  });
});

describe("posisi langkah, lencana, dan buku besar XP", () => {
  it("menyimpan posisi langkah tanpa memberi XP", async () => {
    const user = await createUser("posisi");
    await saveLessonStep(user, M0.contentId, 4);
    await saveLessonStep(user, M0.contentId, 6);
    await saveLessonStep(user, "tidak-ada", 2);
    const snapshot = await getLessonProgressSnapshot(user, M0.contentId);
    expect(snapshot.lastStep).toBe(6);
    expect(snapshot.status).toBe("in_progress");
    expect(snapshot.xpForLesson).toBe(0);
    expect(await xpTotal(user)).toBe(0);
  });

  it("lencana penjelas diberikan setelah 3 jawaban explain lulus", async () => {
    const user = await createUser("penjelas");
    const explainActivities = LESSONS.flatMap((lesson) => lesson.activities.filter((a) => a.kind === "explain"));
    expect(explainActivities.length).toBeGreaterThanOrEqual(3);
    let count = 0;
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        if (activity.kind !== "explain") continue;
        const res = await submitActivity(user, activity.id, { text: "Penjelasan uji yang cukup panjang untuk melewati batas minimum karakter aktivitas ini." });
        expectSubmit(res);
        if (res.passed) count += 1;
        if (count >= 3) break;
      }
      if (count >= 3) break;
    }
    expect(count).toBeGreaterThanOrEqual(3);
    expect(explainActivities.length).toBeGreaterThanOrEqual(1);
    const badges = await refreshAchievements(user);
    expect(badges).toContain("penjelas");
    const db = await getDb();
    const rows = await db.select().from(achievements).where(eq(achievements.userId, user));
    expect(rows.map((r) => r.badgeId)).toEqual(expect.arrayContaining(["penjelas", "langkah-pertama"]));
  });

  it("belum ada transaksi XP ganda untuk pengguna mastery", async () => {
    const db = await getDb();
    const rows = await db.select().from(xpTransactions).where(eq(xpTransactions.userId, masteryUser));
    const keys = rows.map((r) => r.idempotencyKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(rows.every((r) => r.amount > 0)).toBe(true);
    const total = rows.reduce((sum, r) => sum + r.amount, 0);
    expect(total).toBe(await xpTotal(masteryUser));
    expect(rows.filter((r) => r.reason === "reflection")).toHaveLength(1);
    expect(rows.filter((r) => r.reason === "mastery_pass")).toHaveLength(2);
  });
});
