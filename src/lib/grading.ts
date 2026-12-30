import "server-only";
import { randomUUID } from "node:crypto";
import { and, count, eq, sql } from "drizzle-orm";
import { getActivityEntry, getLessonById } from "@/content/index";
import { activityXp } from "@/content/public";
import type { Activity, CodeRunActivity, CodeTestActivity, ExplainActivity, Lesson } from "@/content/schema";
import { getDb, type Database } from "@/lib/db";
import {
  achievements,
  activityAttempts,
  activityCompletions,
  learningEvents,
  lessonProgress,
  masteryEvidence,
  masteryRecords,
  reviewSchedules,
  xpTransactions,
} from "@/lib/db/schema";
import { BADGES, firstReviewDue, nextReview } from "@/lib/progress";
import {
  CODE_LIMITS,
  runHiddenTests,
  runProgram,
  validateSource,
  type RunCaseResult,
} from "@/lib/runner";
import type { Diagnostic } from "@/lib/runner/diagnostics";

export type SubmissionInput = {
  choice?: number;
  reason?: string;
  order?: number[];
  source?: string;
  text?: string;
  hintsRevealed?: number;
};

export type SubmitResult = {
  ok: true;
  passed: boolean;
  alreadyCompleted: boolean;
  xpAwarded: number;
  explanation?: string;
  optionFeedback?: string | null;
  feedback?: string;
  tests?: { passed: number; total: number; failedCases: number[] };
  runCases?: RunCaseResult[];
  diagnostics?: Diagnostic[];
  message?: string;
  review?: { step: number; intervalDays: number; dueAt: string; correct: boolean };
  sampleAnswer?: string;
  badges: string[];
};

export type SubmitError = {
  ok: false;
  error: string;
  code?: "INVALID_INPUT" | "REASON_REQUIRED" | "TOO_SHORT" | "NOT_FOUND";
};

export type SubmitOutcome = SubmitResult | SubmitError;

function fail(error: string, code: SubmitError["code"] = "INVALID_INPUT"): SubmitError {
  return { ok: false, error, code };
}

async function awardXp(
  db: Database,
  input: { userId: string; amount: number; reason: string; idempotencyKey: string; attemptId?: string },
): Promise<number> {
  if (input.amount <= 0) return 0;
  const inserted = await db
    .insert(xpTransactions)
    .values({
      id: randomUUID(),
      userId: input.userId,
      amount: input.amount,
      reason: input.reason,
      idempotencyKey: input.idempotencyKey,
      sourceAttemptId: input.attemptId,
    })
    .onConflictDoNothing({ target: xpTransactions.idempotencyKey })
    .returning({ id: xpTransactions.id });
  return inserted.length > 0 ? input.amount : 0;
}

async function hasRevealedSolution(db: Database, userId: string, activityId: string): Promise<boolean> {
  const rows = await db
    .select({ id: learningEvents.id })
    .from(learningEvents)
    .where(
      and(
        eq(learningEvents.userId, userId),
        eq(learningEvents.eventType, "solution_revealed"),
        sql`${learningEvents.context}->>'activityId' = ${activityId}`,
      ),
    )
    .limit(1);
  return rows.length > 0;
}

async function raiseMastery(
  db: Database,
  input: {
    userId: string;
    objectiveIds: string[];
    target: number;
    kind: string;
    refId: string;
    detail?: Record<string, unknown>;
  },
): Promise<boolean> {
  let updated = false;
  const now = new Date();
  for (const objectiveId of input.objectiveIds) {
    const existing = await db
      .select({ level: masteryRecords.level })
      .from(masteryRecords)
      .where(and(eq(masteryRecords.userId, input.userId), eq(masteryRecords.objectiveId, objectiveId)))
      .limit(1);
    const current = existing[0]?.level ?? 0;
    if (current < input.target) {
      if (existing[0]) {
        await db
          .update(masteryRecords)
          .set({ level: input.target, updatedAt: now, assessedAt: now })
          .where(and(eq(masteryRecords.userId, input.userId), eq(masteryRecords.objectiveId, objectiveId)));
      } else {
        await db.insert(masteryRecords).values({
          userId: input.userId,
          objectiveId,
          level: input.target,
          assessedAt: now,
          updatedAt: now,
        });
      }
      await db.insert(masteryEvidence).values({
        id: randomUUID(),
        userId: input.userId,
        objectiveId,
        kind: input.kind,
        refId: input.refId,
        detail: { ...(input.detail ?? {}), targetLevel: input.target },
      });
      updated = true;
    }
  }
  return updated;
}

async function ensureReviewSchedules(
  db: Database,
  userId: string,
  lesson: Lesson,
  now: Date = new Date(),
): Promise<void> {
  const due = firstReviewDue(now);
  for (const review of lesson.reviews) {
    await db
      .insert(reviewSchedules)
      .values({
        id: randomUUID(),
        userId,
        conceptId: review.conceptId,
        lessonId: lesson.contentId,
        activityId: review.activity.id,
        label: review.label,
        step: due.step,
        intervalDays: due.intervalDays,
        dueAt: due.dueAt,
      })
      .onConflictDoNothing();
  }
}

/** Menghitung ulang lencana yang layak dimiliki pengguna dan menyimpannya secara idempoten. */
export async function refreshAchievements(userId: string): Promise<string[]> {
  const db = await getDb();
  const earned: string[] = [];

  const [xpRow] = await db
    .select({ n: count() })
    .from(xpTransactions)
    .where(and(eq(xpTransactions.userId, userId), sql`${xpTransactions.amount} > 0`));
  if ((xpRow?.n ?? 0) > 0) earned.push("langkah-pertama");

  const [masteryRow] = await db
    .select({ n: count() })
    .from(activityAttempts)
    .where(
      and(
        eq(activityAttempts.userId, userId),
        eq(activityAttempts.stage, "mastery"),
        eq(activityAttempts.passed, true),
      ),
    );
  if ((masteryRow?.n ?? 0) > 0) earned.push("mastery-pertama");

  const [lessonRow] = await db
    .select({ n: count() })
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.status, "completed")));
  if ((lessonRow?.n ?? 0) > 0) earned.push("refleksi-pertama");

  const [ownershipRow] = await db
    .select({ n: count() })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, userId),
        eq(lessonProgress.lessonId, "m5-hukum-ownership"),
        eq(lessonProgress.status, "completed"),
      ),
    );
  if ((ownershipRow?.n ?? 0) > 0) earned.push("penjaga-ownership");

  const [explainRow] = await db
    .select({ n: sql<number>`count(distinct ${activityAttempts.activityId})` })
    .from(activityAttempts)
    .where(
      and(
        eq(activityAttempts.userId, userId),
        eq(activityAttempts.kind, "explain"),
        eq(activityAttempts.passed, true),
      ),
    );
  if (Number(explainRow?.n ?? 0) >= 3) earned.push("penjelas");

  const [reviewRow] = await db
    .select({ n: count() })
    .from(activityAttempts)
    .where(
      and(
        eq(activityAttempts.userId, userId),
        eq(activityAttempts.stage, "review"),
        eq(activityAttempts.passed, true),
      ),
    );
  if ((reviewRow?.n ?? 0) > 0) earned.push("review-pertama");

  const valid = new Set(BADGES.map((b) => b.id));
  for (const badgeId of earned.filter((id) => valid.has(id))) {
    await db.insert(achievements).values({ userId, badgeId }).onConflictDoNothing();
  }
  return earned;
}

type GradeOutput = {
  passed: boolean;
  explanation?: string;
  optionFeedback?: string | null;
  feedback?: string;
  tests?: { passed: number; total: number; failedCases: number[] };
  runCases?: RunCaseResult[];
  diagnostics?: Diagnostic[];
  message?: string;
  sampleAnswer?: string;
  submissionRecord: Record<string, unknown>;
  resultRecord: Record<string, unknown>;
};

async function gradeActivity(
  activity: Activity,
  input: SubmissionInput,
): Promise<GradeOutput | SubmitError> {
  switch (activity.kind) {
    case "quiz":
    case "prediction": {
      const choice = input.choice;
      if (typeof choice !== "number" || !Number.isInteger(choice) || choice < 0 || choice >= activity.options.length) {
        return fail("Pilih salah satu jawaban terlebih dahulu.");
      }
      const reason = typeof input.reason === "string" ? input.reason.trim() : "";
      if (activity.kind === "prediction" && activity.requireReason && reason.length < 10) {
        return fail(
          "Tuliskan alasanmu minimal 10 karakter sebelum mengunci prediksi. Prediksi tanpa alasan tidak dihitung sebagai bukti.",
          "REASON_REQUIRED",
        );
      }
      const passed = choice === activity.correctIndex;
      return {
        passed,
        explanation: activity.explanation,
        optionFeedback: activity.optionFeedback?.[choice] ?? null,
        feedback: passed ? "Jawaban benar." : "Belum tepat. Baca umpan balik lalu coba lagi.",
        submissionRecord: { choice, ...(reason ? { reason } : {}) },
        resultRecord: { passed, choice },
      };
    }
    case "parsons": {
      const order = input.order;
      const n = activity.lines.length;
      if (
        !Array.isArray(order) ||
        order.length !== n ||
        !order.every((x) => Number.isInteger(x)) ||
        new Set(order).size !== n ||
        order.some((x) => x < 0 || x >= n)
      ) {
        return fail("Susunan blok tidak valid. Semua blok harus dipakai tepat satu kali.");
      }
      const passed = order.every((value, i) => value === i);
      return {
        passed,
        explanation: activity.explanation,
        feedback: passed ? "Susunan benar." : "Susunan belum tepat. Periksa urutan dan indentasi logisnya.",
        submissionRecord: { order },
        resultRecord: { passed },
      };
    }
    case "code-test": {
      const source = input.source;
      const invalid = validateSource(source);
      if (invalid) return fail(invalid);
      const tested = await runHiddenTests(source as string, (activity as CodeTestActivity).hiddenTests);
      return {
        passed: tested.success,
        tests: { passed: tested.testsPassed, total: tested.testsTotal, failedCases: tested.failedCases },
        diagnostics: tested.diagnostics,
        message: tested.message,
        feedback: tested.success ? "Semua tes lulus." : "Belum semua tes lulus. Perbaiki lalu coba lagi.",
        submissionRecord: { source },
        resultRecord: {
          passed: tested.success,
          testsPassed: tested.testsPassed,
          testsTotal: tested.testsTotal,
          failedCases: tested.failedCases,
          message: tested.message,
        },
      };
    }
    case "code-run": {
      const runActivity = activity as CodeRunActivity;
      const source = input.source;
      const invalid = validateSource(source);
      if (invalid) return fail(invalid);
      if (runActivity.examples.length + runActivity.hiddenCases.length > CODE_LIMITS.maxRunCases) {
        return fail("Aktivitas ini memiliki terlalu banyak kasus uji.");
      }
      const ran = await runProgram(source as string, runActivity.examples, runActivity.hiddenCases);
      return {
        passed: ran.success,
        runCases: ran.cases,
        diagnostics: ran.diagnostics,
        message: ran.message,
        feedback: ran.success ? "Keluaran program sesuai." : "Keluaran program belum sesuai. Bandingkan hasilnya dengan yang diharapkan.",
        submissionRecord: { source },
        resultRecord: { passed: ran.success, cases: ran.cases.filter((c) => !c.hidden) },
      };
    }
    case "explain": {
      const explainActivity = activity as ExplainActivity;
      const text = typeof input.text === "string" ? input.text.trim() : "";
      if (text.length < explainActivity.minLength) {
        return fail(
          `Jawabanmu terlalu singkat (${text.length} karakter). Tulis minimal ${explainActivity.minLength} karakter agar cukup menjelaskan alasanmu.`,
          "TOO_SHORT",
        );
      }
      return {
        passed: true,
        feedback: "Penjelasan tercatat sebagai bukti pemahaman. Bandingkan dengan checklist dan contoh jawaban.",
        sampleAnswer: explainActivity.sampleAnswer,
        submissionRecord: { text },
        resultRecord: { passed: true, length: text.length },
      };
    }
  }
}

function masteryTargetForStage(stage: string): number | null {
  switch (stage) {
    case "mastery":
      return 3;
    case "independent":
    case "make":
      return 2;
    case "precheck":
    case "review":
      return null;
    default:
      return 1;
  }
}

/** Mengirim jawaban aktivitas, menilai di server, mencatat bukti, dan memberikan XP secara idempoten. */
export async function submitActivity(userId: string, activityId: string, input: SubmissionInput): Promise<SubmitOutcome> {
  const entry = getActivityEntry(activityId);
  if (!entry) return fail("Aktivitas tidak ditemukan.", "NOT_FOUND");
  const { activity, lesson, reviewConceptId } = entry;
  const db = await getDb();
  const now = new Date();
  const attemptId = randomUUID();

  const graded = await gradeActivity(activity, input);
  if ("ok" in graded) return graded;

  await db.insert(activityAttempts).values({
    id: attemptId,
    userId,
    activityId: activity.id,
    lessonId: lesson.contentId,
    kind: activity.kind,
    stage: activity.stage,
    submission: graded.submissionRecord,
    passed: graded.passed,
    result: graded.resultRecord,
  });

  const xp = activityXp(activity);
  let xpAwarded = 0;
  let alreadyCompleted = false;
  let review: SubmitResult["review"];

  if (reviewConceptId) {
    // Aktivitas review: XP diberikan per langkah jadwal, bukan sekali per aktivitas.
    const [schedule] = await db
      .select()
      .from(reviewSchedules)
      .where(
        and(
          eq(reviewSchedules.userId, userId),
          eq(reviewSchedules.conceptId, reviewConceptId),
          eq(reviewSchedules.lessonId, lesson.contentId),
        ),
      )
      .limit(1);

    if (schedule) {
      if (graded.passed) {
        alreadyCompleted = true;
        const transition = nextReview(schedule.step, true, now);
        await db
          .update(reviewSchedules)
          .set({
            step: transition.step,
            intervalDays: transition.intervalDays,
            dueAt: transition.dueAt,
            lastResult: "correct",
            lastReviewedAt: now,
            updatedAt: now,
          })
          .where(eq(reviewSchedules.id, schedule.id));
        xpAwarded = await awardXp(db, {
          userId,
          amount: xp,
          reason: "review_correct",
          idempotencyKey: `review:${userId}:${schedule.id}:${schedule.step}`,
          attemptId,
        });
        await db
          .insert(activityCompletions)
          .values({ userId, activityId: activity.id, lessonId: lesson.contentId })
          .onConflictDoNothing();
        review = {
          step: transition.step,
          intervalDays: transition.intervalDays,
          dueAt: transition.dueAt.toISOString(),
          correct: true,
        };
      } else {
        const transition = nextReview(schedule.step, false, now);
        await db
          .update(reviewSchedules)
          .set({
            step: transition.step,
            intervalDays: transition.intervalDays,
            dueAt: transition.dueAt,
            lastResult: "incorrect",
            lastReviewedAt: now,
            updatedAt: now,
          })
          .where(eq(reviewSchedules.id, schedule.id));
        review = {
          step: transition.step,
          intervalDays: transition.intervalDays,
          dueAt: transition.dueAt.toISOString(),
          correct: false,
        };
      }
    } else {
      const scheduleId = randomUUID();
      const transition = graded.passed ? nextReview(0, true, now) : nextReview(0, false, now);
      await db.insert(reviewSchedules).values({
        id: scheduleId,
        userId,
        conceptId: reviewConceptId,
        lessonId: lesson.contentId,
        activityId: activity.id,
        label: lesson.reviews.find((r) => r.conceptId === reviewConceptId)?.label ?? activity.title,
        step: transition.step,
        intervalDays: transition.intervalDays,
        dueAt: transition.dueAt,
        lastResult: graded.passed ? "correct" : "incorrect",
        lastReviewedAt: now,
      });
      if (graded.passed) {
        xpAwarded = await awardXp(db, {
          userId,
          amount: xp,
          reason: "review_correct",
          idempotencyKey: `review:${userId}:${scheduleId}:0`,
          attemptId,
        });
        await db
          .insert(activityCompletions)
          .values({ userId, activityId: activity.id, lessonId: lesson.contentId })
          .onConflictDoNothing();
      }
      review = {
        step: transition.step,
        intervalDays: transition.intervalDays,
        dueAt: transition.dueAt.toISOString(),
        correct: graded.passed,
      };
    }
    const badges = await refreshAchievements(userId);
    return {
      ok: true,
      passed: graded.passed,
      alreadyCompleted: graded.passed,
      xpAwarded,
      explanation: graded.explanation,
      optionFeedback: graded.optionFeedback,
      feedback: graded.feedback,
      diagnostics: graded.diagnostics,
      message: graded.message,
      tests: graded.tests,
      runCases: graded.runCases,
      review,
      badges,
    };
  }

  const [existing] = await db
    .select({ activityId: activityCompletions.activityId })
    .from(activityCompletions)
    .where(and(eq(activityCompletions.userId, userId), eq(activityCompletions.activityId, activity.id)))
    .limit(1);

  if (graded.passed && existing) {
    alreadyCompleted = true;
  } else if (graded.passed) {
    const inserted = await db
      .insert(activityCompletions)
      .values({ userId, activityId: activity.id, lessonId: lesson.contentId })
      .onConflictDoNothing()
      .returning({ activityId: activityCompletions.activityId });

    if (inserted.length > 0) {
      const revealed = await hasRevealedSolution(db, userId, activity.id);
      if (activity.stage !== "precheck" && !revealed) {
        xpAwarded = await awardXp(db, {
          userId,
          amount: xp,
          reason: activity.stage === "mastery" ? "mastery_pass" : "activity_complete",
          idempotencyKey: `activity:${userId}:${activity.id}`,
          attemptId,
        });
      }

      const target = masteryTargetForStage(activity.stage);
      if (target !== null) {
        await raiseMastery(db, {
          userId,
          objectiveIds: lesson.objectives.map((o) => o.id),
          target,
          kind: activity.kind,
          refId: activity.id,
          detail: { lessonId: lesson.contentId, stage: activity.stage, attemptId },
        });
      }

      if (activity.stage === "mastery") {
        await ensureReviewSchedules(db, userId, lesson, now);
      }
    }
  }

  const badges = graded.passed ? await refreshAchievements(userId) : [];
  return {
    ok: true,
    passed: graded.passed,
    alreadyCompleted,
    xpAwarded,
    explanation: graded.explanation,
    optionFeedback: graded.optionFeedback,
    feedback: graded.feedback,
    diagnostics: graded.diagnostics,
    message: graded.message,
    tests: graded.tests,
    runCases: graded.runCases,
    sampleAnswer: graded.sampleAnswer,
    review,
    badges,
  };
}

export type ReflectionResult =
  | {
      ok: true;
      completed: boolean;
      xpAwarded: number;
      message: string;
      missingMastery?: string[];
      nextReviewAt?: string;
      badges: string[];
    }
  | { ok: false; error: string; code?: "NOT_FOUND" | "TOO_SHORT" };

/** Menyimpan refleksi. Pelajaran baru selesai bila semua mastery check sudah lulus. */
export async function submitReflection(userId: string, lessonId: string, rawText: string): Promise<ReflectionResult> {
  const lesson = getLessonById(lessonId);
  if (!lesson) return { ok: false, error: "Pelajaran tidak ditemukan.", code: "NOT_FOUND" };
  const text = rawText.trim();
  if (text.length < lesson.reflection.minLength) {
    return {
      ok: false,
      error: `Refleksi terlalu singkat (${text.length} karakter). Tulis minimal ${lesson.reflection.minLength} karakter.`,
      code: "TOO_SHORT",
    };
  }
  const db = await getDb();
  const now = new Date();

  const masteryActivities = lesson.activities.filter((a) => a.stage === "mastery");
  const completedRows = await db
    .select({ activityId: activityCompletions.activityId })
    .from(activityCompletions)
    .where(and(eq(activityCompletions.userId, userId), eq(activityCompletions.lessonId, lessonId)));
  const completedIds = new Set(completedRows.map((r) => r.activityId));
  const missingMastery = masteryActivities.filter((a) => !completedIds.has(a.id)).map((a) => a.title);

  const [existing] = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);

  const allMastered = missingMastery.length === 0;

  if (!existing) {
    await db.insert(lessonProgress).values({
      userId,
      lessonId,
      status: allMastered ? "completed" : "in_progress",
      lastStep: 0,
      reflection: text,
      reflectionAt: now,
      startedAt: now,
      completedAt: allMastered ? now : null,
      updatedAt: now,
    });
  } else {
    await db
      .update(lessonProgress)
      .set({
        reflection: text,
        reflectionAt: now,
        status: allMastered ? "completed" : existing.status,
        completedAt: existing.completedAt ?? (allMastered ? now : null),
        updatedAt: now,
      })
      .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)));
  }

  if (!allMastered) {
    return {
      ok: true,
      completed: false,
      xpAwarded: 0,
      message: "Refleksi tersimpan, tetapi pelajaran belum selesai. Lulus semua mastery check terlebih dahulu.",
      missingMastery,
      badges: [],
    };
  }

  const alreadyCompletedBefore = existing?.status === "completed";
  const xpAwarded = alreadyCompletedBefore
    ? 0
    : await awardXp(db, {
        userId,
        amount: 12,
        reason: "reflection",
        idempotencyKey: `reflection:${userId}:${lessonId}`,
      });

  await raiseMastery(db, {
    userId,
    objectiveIds: lesson.objectives.map((o) => o.id),
    target: 4,
    kind: "reflection",
    refId: lessonId,
  });
  await ensureReviewSchedules(db, userId, lesson, now);

  const [nextSchedule] = await db
    .select({ dueAt: reviewSchedules.dueAt })
    .from(reviewSchedules)
    .where(and(eq(reviewSchedules.userId, userId), eq(reviewSchedules.lessonId, lessonId)))
    .orderBy(reviewSchedules.dueAt)
    .limit(1);

  const badges = await refreshAchievements(userId);
  return {
    ok: true,
    completed: true,
    xpAwarded,
    message: alreadyCompletedBefore
      ? "Refleksi diperbarui. Pelajaran ini sudah selesai sebelumnya."
      : "Pelajaran selesai! Refleksi dan mastery check tercatat sebagai bukti.",
    nextReviewAt: nextSchedule?.dueAt.toISOString(),
    badges,
  };
}

export type SolutionResult =
  | { ok: true; solution: string; xpForfeited: boolean }
  | { ok: false; error: string };

/** Membuka solusi contoh. Jika aktivitas belum selesai, XP aktivitas itu hangus. */
export async function revealSolution(userId: string, activityId: string): Promise<SolutionResult> {
  const entry = getActivityEntry(activityId);
  if (!entry) return { ok: false, error: "Aktivitas tidak ditemukan." };
  const { activity, lesson } = entry;
  let solution: string | undefined;
  switch (activity.kind) {
    case "code-test":
    case "code-run":
      solution = activity.workedSolution;
      break;
    case "explain":
      solution = activity.sampleAnswer;
      break;
    default:
      solution = activity.explanation;
      break;
  }
  if (!solution) return { ok: false, error: "Aktivitas ini tidak memiliki solusi contoh." };

  const db = await getDb();
  const [completed] = await db
    .select({ activityId: activityCompletions.activityId })
    .from(activityCompletions)
    .where(and(eq(activityCompletions.userId, userId), eq(activityCompletions.activityId, activity.id)))
    .limit(1);

  const repeated = await db
    .select({ id: learningEvents.id })
    .from(learningEvents)
    .where(
      and(
        eq(learningEvents.userId, userId),
        eq(learningEvents.eventType, "solution_revealed"),
        sql`${learningEvents.context}->>'activityId' = ${activityId}`,
      ),
    )
    .limit(1);

  if (repeated.length === 0) {
    await db.insert(learningEvents).values({
      id: randomUUID(),
      userId,
      eventType: "solution_revealed",
      context: { activityId, lessonId: lesson.contentId },
    });
  }

  return { ok: true, solution, xpForfeited: !completed && activity.stage !== "precheck" && activityXp(activity) > 0 };
}

/** Menyimpan posisi langkah terakhir. Tidak memberikan XP. */
export async function saveLessonStep(userId: string, lessonId: string, lastStep: number): Promise<void> {
  if (!getLessonById(lessonId)) return;
  const step = Math.max(0, Math.min(Math.floor(lastStep), 500));
  const db = await getDb();
  const now = new Date();
  await db
    .insert(lessonProgress)
    .values({ userId, lessonId, lastStep: step, status: "in_progress", startedAt: now, updatedAt: now })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.lessonId],
      set: { lastStep: step, updatedAt: now },
    });
}

export type LessonProgressSnapshot = {
  status: "in_progress" | "completed";
  lastStep: number;
  reflection: string | null;
  completedAt: string | null;
  completedActivityIds: string[];
  revealedSolutionIds: string[];
  xpForLesson: number;
};

/** Ringkasan progres seorang pengguna untuk satu pelajaran (untuk UI workspace). */
export async function getLessonProgressSnapshot(userId: string, lessonId: string): Promise<LessonProgressSnapshot> {
  const db = await getDb();
  const [progress] = await db
    .select()
    .from(lessonProgress)
    .where(and(eq(lessonProgress.userId, userId), eq(lessonProgress.lessonId, lessonId)))
    .limit(1);
  const completions = await db
    .select({ activityId: activityCompletions.activityId })
    .from(activityCompletions)
    .where(and(eq(activityCompletions.userId, userId), eq(activityCompletions.lessonId, lessonId)));
  const revealed = await db
    .select({ context: learningEvents.context })
    .from(learningEvents)
    .where(
      and(
        eq(learningEvents.userId, userId),
        eq(learningEvents.eventType, "solution_revealed"),
        sql`${learningEvents.context}->>'lessonId' = ${lessonId}`,
      ),
    );
  const activityIds = new Set(completions.map((c) => c.activityId));
  const lesson = getLessonById(lessonId);
  const xpKeys = lesson
    ? [
        ...lesson.activities.filter((a) => activityIds.has(a.id)).map((a) => `activity:${userId}:${a.id}`),
        `reflection:${userId}:${lessonId}`,
      ]
    : [];
  let xpForLesson = 0;
  if (xpKeys.length > 0) {
    const xpRows = await db
      .select({ amount: xpTransactions.amount, key: xpTransactions.idempotencyKey })
      .from(xpTransactions)
      .where(eq(xpTransactions.userId, userId));
    const keySet = new Set(xpKeys);
    xpForLesson = xpRows.filter((r) => keySet.has(r.key)).reduce((sum, r) => sum + r.amount, 0);
  }
  return {
    status: progress?.status ?? "in_progress",
    lastStep: progress?.lastStep ?? 0,
    reflection: progress?.reflection ?? null,
    completedAt: progress?.completedAt ? progress.completedAt.toISOString() : null,
    completedActivityIds: [...activityIds],
    revealedSolutionIds: revealed
      .map((r) => (r.context && typeof r.context.activityId === "string" ? r.context.activityId : null))
      .filter((x): x is string => Boolean(x)),
    xpForLesson,
  };
}


