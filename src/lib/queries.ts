import "server-only";
import { and, count, eq, lte } from "drizzle-orm";
import {
  LESSONS,
  OBJECTIVES,
  getActivityEntry,
  getLessonById,
  getLessonsByModule,
  getModuleById,
  getNextLesson,
  type ObjectiveMeta,
} from "@/content/index";
import { sanitizeActivity, toPublicLesson, type PublicActivity, type PublicLesson } from "@/content/public";
import { getLessonProgressSnapshot, type LessonProgressSnapshot } from "@/lib/grading";
import { MODULES, STAGE_META, type ModuleInfo } from "@/content/data/modules";
import type { Lesson } from "@/content/schema";
import { getDb } from "@/lib/db";
import {
  achievements,
  activityAttempts,
  activityCompletions,
  learnerProfiles,
  lessonProgress,
  masteryEvidence,
  masteryRecords,
  reviewSchedules,
  xpTransactions,
  type LearnerPrefs,
} from "@/lib/db/schema";
import { DEFAULT_PREFS } from "@/lib/db/schema";
import { BADGES, computeStreak, dayKey, firstReviewDue, nextReview, rankForXp, type Rank } from "@/lib/progress";

export type ProgressRow = typeof lessonProgress.$inferSelect;

export async function getUserLessonProgress(userId: string): Promise<ProgressRow[]> {
  const db = await getDb();
  return db.select().from(lessonProgress).where(eq(lessonProgress.userId, userId));
}

export async function getTotalXp(userId: string): Promise<number> {
  const db = await getDb();
  const rows = await db.select({ amount: xpTransactions.amount }).from(xpTransactions).where(eq(xpTransactions.userId, userId));
  return rows.reduce((sum, r) => sum + r.amount, 0);
}

export type ModuleProgressSummary = {
  moduleId: string;
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  percent: number;
  nextLessonId: string | null;
  status: "locked" | "available" | "in_progress" | "completed";
};

export function summarizeModules(progressRows: ProgressRow[]): ModuleProgressSummary[] {
  const byLesson = new Map(progressRows.map((r) => [r.lessonId, r]));
  return MODULES.map((module) => {
    const lessons = getLessonsByModule(module.id);
    const totalLessons = lessons.length;
    const completedLessons = lessons.filter((l) => byLesson.get(l.contentId)?.status === "completed").length;
    const startedLessons = lessons.filter((l) => {
      const p = byLesson.get(l.contentId);
      return p !== undefined;
    }).length;
    const nextLesson = lessons.find((l) => byLesson.get(l.contentId)?.status !== "completed") ?? null;
    let status: ModuleProgressSummary["status"];
    if (totalLessons === 0) status = "locked";
    else if (completedLessons === totalLessons) status = "completed";
    else if (startedLessons > 0) status = "in_progress";
    else status = "available";
    return {
      moduleId: module.id,
      totalLessons,
      completedLessons,
      startedLessons,
      percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
      nextLessonId: nextLesson?.contentId ?? null,
      status,
    };
  });
}

export type DashboardData = {
  displayName: string;
  totalXp: number;
  rank: { current: Rank; next: Rank | null; progress: number };
  streak: number;
  activeDays: number;
  lessonsCompleted: number;
  lessonsAvailable: number;
  masteryCount: number;
  masteryLevel3Plus: number;
  dueReviews: number;
  badges: { id: string; name: string; description: string; icon: string; earnedAt: string | null }[];
  nextLesson: Lesson | null;
  resumeLesson: Lesson | null;
  lessonRows: { lesson: Lesson; module: ModuleInfo; status: "not_started" | "in_progress" | "completed"; progress: ProgressRow | null }[];
};

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const db = await getDb();
  const xpRows = await db.select().from(xpTransactions).where(eq(xpTransactions.userId, userId));
  const progressRows = await getUserLessonProgress(userId);
  const masteryRows = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, userId));
  const earnedRows = await db.select().from(achievements).where(eq(achievements.userId, userId));
  const now = new Date();
  const dueRows = await db
    .select({ n: count() })
    .from(reviewSchedules)
    .where(and(eq(reviewSchedules.userId, userId), lte(reviewSchedules.dueAt, now)));

  const totalXp = xpRows.reduce((sum, r) => sum + r.amount, 0);
  const activeDays = new Set(xpRows.map((r) => dayKey(r.createdAt)));
  const progressMap = new Map(progressRows.map((r) => [r.lessonId, r]));

  const nextLesson = LESSONS.find((l) => progressMap.get(l.contentId)?.status !== "completed") ?? null;
  const inProgress = progressRows
    .filter((r) => r.status !== "completed")
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  const resumeLesson =
    (inProgress.length > 0 ? getLessonById(inProgress[0].lessonId) : undefined) ?? nextLesson ?? null;

  const earnedMap = new Map(earnedRows.map((r) => [r.badgeId, r.earnedAt]));
  const badges = BADGES.map((b) => ({
    id: b.id,
    name: b.name,
    description: b.description,
    icon: b.icon,
    earnedAt: earnedMap.get(b.id)?.toISOString() ?? null,
  })).sort((a, b) => {
    if (a.earnedAt && b.earnedAt) return b.earnedAt.localeCompare(a.earnedAt);
    if (a.earnedAt) return -1;
    if (b.earnedAt) return 1;
    return 0;
  });

  const lessonRows = LESSONS.map((lesson) => {
    const progress = progressMap.get(lesson.contentId) ?? null;
    return {
      lesson,
      module: getModuleById(lesson.moduleId)!,
      status: progress?.status === "completed" ? ("completed" as const) : progress ? ("in_progress" as const) : ("not_started" as const),
      progress,
    };
  });

  return {
    displayName: "",
    totalXp,
    rank: rankForXp(totalXp),
    streak: computeStreak(activeDays, now),
    activeDays: activeDays.size,
    lessonsCompleted: lessonRows.filter((r) => r.status === "completed").length,
    lessonsAvailable: LESSONS.length,
    masteryCount: masteryRows.length,
    masteryLevel3Plus: masteryRows.filter((m) => m.level >= 3).length,
    dueReviews: Number(dueRows[0]?.n ?? 0),
    badges,
    nextLesson,
    resumeLesson,
    lessonRows,
  };
}

export type CurriculumOverview = {
  modules: {
    module: ModuleInfo;
    lessons: { lesson: Lesson; status: "not_started" | "in_progress" | "completed" }[];
    summary: ModuleProgressSummary;
  }[];
  stages: { stage: ModuleInfo["stage"]; meta: (typeof STAGE_META)[ModuleInfo["stage"]]; modules: ModuleInfo[] }[];
};

export async function getCurriculumOverview(userId: string): Promise<CurriculumOverview> {
  const progressRows = await getUserLessonProgress(userId);
  const progressMap = new Map(progressRows.map((r) => [r.lessonId, r]));
  const summaries = new Map(summarizeModules(progressRows).map((s) => [s.moduleId, s]));
  const stageOrder: ModuleInfo["stage"][] = ["I", "II", "III", "IV", "ADV"];
  return {
    modules: MODULES.map((module) => ({
      module,
      lessons: getLessonsByModule(module.id).map((lesson) => ({
        lesson,
        status:
          progressMap.get(lesson.contentId)?.status === "completed"
            ? ("completed" as const)
            : progressMap.has(lesson.contentId)
              ? ("in_progress" as const)
              : ("not_started" as const),
      })),
      summary: summaries.get(module.id)!,
    })),
    stages: stageOrder.map((stage) => ({
      stage,
      meta: STAGE_META[stage],
      modules: MODULES.filter((m) => m.stage === stage),
    })),
  };
}

export type DueReviewItem = {
  scheduleId: string;
  conceptId: string;
  label: string;
  lessonId: string;
  lessonTitle: string;
  dueAt: string;
  intervalDays: number;
  step: number;
  activity: PublicActivity;
};

export type UpcomingReviewItem = {
  scheduleId: string;
  label: string;
  lessonId: string;
  lessonTitle: string;
  dueAt: string;
  intervalDays: number;
  step: number;
  lastResult: string | null;
};

export async function getReviewData(userId: string): Promise<{
  due: DueReviewItem[];
  upcoming: UpcomingReviewItem[];
  completedReviewCount: number;
}> {
  const db = await getDb();
  const rows = await db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, userId));
  const now = new Date();
  const sorted = [...rows].sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  const due: DueReviewItem[] = [];
  const upcoming: UpcomingReviewItem[] = [];
  for (const row of sorted) {
    const lesson = getLessonById(row.lessonId);
    const lessonTitle = lesson?.title ?? row.lessonId;
    if (row.dueAt <= now) {
      const entry = getActivityEntry(row.activityId);
      if (!entry) continue;
      due.push({
        scheduleId: row.id,
        conceptId: row.conceptId,
        label: row.label,
        lessonId: row.lessonId,
        lessonTitle,
        dueAt: row.dueAt.toISOString(),
        intervalDays: row.intervalDays,
        step: row.step,
        activity: sanitizeActivity(entry.activity),
      });
    } else {
      upcoming.push({
        scheduleId: row.id,
        label: row.label,
        lessonId: row.lessonId,
        lessonTitle,
        dueAt: row.dueAt.toISOString(),
        intervalDays: row.intervalDays,
        step: row.step,
        lastResult: row.lastResult,
      });
    }
  }
  const [doneRow] = await db
    .select({ n: count() })
    .from(activityAttempts)
    .where(and(eq(activityAttempts.userId, userId), eq(activityAttempts.stage, "review"), eq(activityAttempts.passed, true)));
  return { due, upcoming, completedReviewCount: Number(doneRow?.n ?? 0) };
}

export type SkillMapObjective = ObjectiveMeta & {
  level: number;
  evidenceCount: number;
  assessedAt: string | null;
};

export type SkillMapLesson = {
  lessonId: string;
  lessonTitle: string;
  moduleId: string;
  moduleTitle: string;
  order: number;
  objectives: SkillMapObjective[];
};

export async function getSkillMapData(userId: string): Promise<{
  lessons: SkillMapLesson[];
  levelCounts: Record<number, number>;
  objectivesMastered: number;
  objectivesTotal: number;
}> {
  const db = await getDb();
  const records = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, userId));
  const evidenceRows = await db
    .select({ objectiveId: masteryEvidence.objectiveId, n: count() })
    .from(masteryEvidence)
    .where(eq(masteryEvidence.userId, userId))
    .groupBy(masteryEvidence.objectiveId);
  const recordMap = new Map(records.map((r) => [r.objectiveId, r]));
  const evidenceMap = new Map(evidenceRows.map((r) => [r.objectiveId, Number(r.n)]));

  const levelCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  let objectivesMastered = 0;

  const lessons: SkillMapLesson[] = LESSONS.map((lesson) => ({
    lessonId: lesson.contentId,
    lessonTitle: lesson.title,
    moduleId: lesson.moduleId,
    moduleTitle: getModuleById(lesson.moduleId)?.title ?? lesson.moduleId,
    order: lesson.order,
    objectives: OBJECTIVES.filter((o) => o.lessonId === lesson.contentId).map((o) => {
      const rec = recordMap.get(o.id);
      const level = rec?.level ?? 0;
      levelCounts[level] = (levelCounts[level] ?? 0) + 1;
      if (level >= 3) objectivesMastered += 1;
      return {
        ...o,
        level,
        evidenceCount: evidenceMap.get(o.id) ?? 0,
        assessedAt: rec?.assessedAt?.toISOString() ?? null,
      };
    }),
  }));

  return { lessons, levelCounts, objectivesMastered, objectivesTotal: OBJECTIVES.length };
}

export type ProfileData = {
  prefs: LearnerPrefs;
  totalXp: number;
  lessonsCompleted: number;
  attemptsCount: number;
  reflectionsCount: number;
};

export async function getProfileData(userId: string): Promise<ProfileData> {
  const db = await getDb();
  const [profile] = await db.select().from(learnerProfiles).where(eq(learnerProfiles.userId, userId)).limit(1);
  const totalXp = await getTotalXp(userId);
  const progressRows = await getUserLessonProgress(userId);
  const [attemptRow] = await db.select({ n: count() }).from(activityAttempts).where(eq(activityAttempts.userId, userId));
  return {
    prefs: { ...DEFAULT_PREFS, ...(profile?.prefs ?? {}) },
    totalXp,
    lessonsCompleted: progressRows.filter((r) => r.status === "completed").length,
    attemptsCount: Number(attemptRow?.n ?? 0),
    reflectionsCount: progressRows.filter((r) => r.reflection && r.reflection.trim().length > 0).length,
  };
}

export type LessonPageData = {
  lesson: Lesson;
  publicLesson: PublicLesson;
  module: ModuleInfo;
  progress: LessonProgressSnapshot;
  nextLesson: Lesson | null;
  prevLesson: Lesson | null;
  dueReviewCount: number;
};

export async function getLessonPageData(userId: string, lessonId: string): Promise<LessonPageData | null> {
  const lesson = getLessonById(lessonId);
  if (!lesson) return null;
  const progress = await getLessonProgressSnapshot(userId, lessonId);
  const idx = LESSONS.findIndex((l) => l.contentId === lessonId);
  const db = await getDb();
  const [dueRow] = await db
    .select({ n: count() })
    .from(reviewSchedules)
    .where(and(eq(reviewSchedules.userId, userId), lte(reviewSchedules.dueAt, new Date())));
  return {
    lesson,
    publicLesson: toPublicLesson(lesson),
    module: getModuleById(lesson.moduleId)!,
    progress,
    nextLesson: getNextLesson(lessonId) ?? null,
    prevLesson: idx > 0 ? LESSONS[idx - 1] : null,
    dueReviewCount: Number(dueRow?.n ?? 0),
  };
}

export type ModulePageData = {
  module: ModuleInfo;
  lessons: { lesson: Lesson; status: "not_started" | "in_progress" | "completed"; progress: ProgressRow | null }[];
  summary: ModuleProgressSummary;
  nextModule: ModuleInfo | null;
  prevModule: ModuleInfo | null;
};

export async function getModulePageData(userId: string, moduleId: string): Promise<ModulePageData | null> {
  const moduleInfo = getModuleById(moduleId);
  if (!moduleInfo) return null;
  const progressRows = await getUserLessonProgress(userId);
  const progressMap = new Map(progressRows.map((r) => [r.lessonId, r]));
  const summary = summarizeModules(progressRows).find((s) => s.moduleId === moduleId)!;
  const idx = MODULES.findIndex((m) => m.id === moduleId);
  return {
    module: moduleInfo,
    lessons: getLessonsByModule(moduleId).map((lesson) => ({
      lesson,
      status:
        progressMap.get(lesson.contentId)?.status === "completed"
          ? ("completed" as const)
          : progressMap.has(lesson.contentId)
            ? ("in_progress" as const)
            : ("not_started" as const),
      progress: progressMap.get(lesson.contentId) ?? null,
    })),
    summary,
    nextModule: idx >= 0 && idx < MODULES.length - 1 ? MODULES[idx + 1] : null,
    prevModule: idx > 0 ? MODULES[idx - 1] : null,
  };
}

/** Dipakai halaman review untuk menghitung jadwal berikutnya di sisi server (test). */
export { firstReviewDue, nextReview };

/** Query kecil untuk menghitung bukti per aktivitas (dipakai di pengujian / audit). */
export async function countCompletedActivities(userId: string): Promise<number> {
  const db = await getDb();
  const [row] = await db.select({ n: count() }).from(activityCompletions).where(eq(activityCompletions.userId, userId));
  return Number(row?.n ?? 0);
}
