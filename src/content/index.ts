// Catatan: file ini hanya boleh diimpor dari Server Components, route handler, atau script server.
// Konten memuat jawaban, hidden test, dan solusi yang tidak boleh masuk bundle browser.
import { lessonSchema, type Activity, type Lesson, type ModuleInfo } from "./schema";
import { MODULES, MODULE_BY_ID } from "./data/modules";
import { m0Lessons } from "./data/lessons/m0";
import { m1Lessons } from "./data/lessons/m1";
import { m2Lessons } from "./data/lessons/m2";
import { m3NilaiDanTipeLessons } from "./data/lessons/m3-nilai-dan-tipe";
import { m3EkspresiLessons } from "./data/lessons/m3-ekspresi-dan-operator";
import { m4PercabanganLessons } from "./data/lessons/m4-percabangan-dan-perulangan";
import { m4FungsiLessons } from "./data/lessons/m4-fungsi-dan-tebak-angka";
import { m5HukumOwnershipLessons } from "./data/lessons/m5-hukum-ownership";
import { m5PinjamLessons } from "./data/lessons/m5-pinjam-dan-slice";
import { m6Lessons } from "./data/lessons/m6-struct-enum";
import { m7Lessons } from "./data/lessons/m7-koleksi";
import { m8Lessons } from "./data/lessons/m8-option-result";
import { m9Lessons } from "./data/lessons/m9-modul-dan-crate";
import { m10Lessons } from "./data/lessons/m10-generics-trait-lifetime";
import { m11Lessons } from "./data/lessons/m11-closure-iterator";
import { m12Lessons } from "./data/lessons/m12-engineering-praktik";
import { m13Lessons } from "./data/lessons/m13-cli-capstone";
import { m14Lessons } from "./data/lessons/m14-smart-pointer-concurrency";
import { m15Lessons } from "./data/lessons/m15-async-future";

const rawLessons: Lesson[] = [
  ...m0Lessons,
  ...m1Lessons,
  ...m2Lessons,
  ...m3NilaiDanTipeLessons,
  ...m3EkspresiLessons,
  ...m4PercabanganLessons,
  ...m4FungsiLessons,
  ...m5HukumOwnershipLessons,
  ...m5PinjamLessons,
  ...m6Lessons,
  ...m7Lessons,
  ...m8Lessons,
  ...m9Lessons,
  ...m10Lessons,
  ...m11Lessons,
  ...m12Lessons,
  ...m13Lessons,
  ...m14Lessons,
  ...m15Lessons,
].map((lesson) => lessonSchema.parse(lesson));

function moduleOrder(moduleId: string): number {
  return MODULE_BY_ID[moduleId]?.order ?? 999;
}

export const LESSONS: Lesson[] = [...rawLessons].sort((a, b) => {
  const m = moduleOrder(a.moduleId) - moduleOrder(b.moduleId);
  return m !== 0 ? m : a.order - b.order;
});

// Validasi integritas konten saat modul dimuat.
const lessonIds = new Set<string>();
const activityIds = new Set<string>();

for (const lesson of LESSONS) {
  if (lessonIds.has(lesson.contentId)) throw new Error(`Duplikat lesson ID: ${lesson.contentId}`);
  lessonIds.add(lesson.contentId);
  if (!MODULE_BY_ID[lesson.moduleId]) throw new Error(`Modul tidak dikenal: ${lesson.moduleId}`);
  for (const activity of [...lesson.activities, ...lesson.reviews.map((r) => r.activity)]) {
    if (activityIds.has(activity.id)) throw new Error(`Duplikat activity ID: ${activity.id}`);
    activityIds.add(activity.id);
  }
}

export type ActivityEntry = {
  activity: Activity;
  lesson: Lesson;
  reviewConceptId?: string;
};

const activityIndex = new Map<string, ActivityEntry>();
for (const lesson of LESSONS) {
  for (const activity of lesson.activities) {
    activityIndex.set(activity.id, { activity, lesson });
  }
  for (const review of lesson.reviews) {
    activityIndex.set(review.activity.id, { activity: review.activity, lesson, reviewConceptId: review.conceptId });
  }
}

export const ACTIVITY_INDEX: ReadonlyMap<string, ActivityEntry> = activityIndex;

export function getActivityEntry(id: string): ActivityEntry | undefined {
  return activityIndex.get(id);
}

export function getLessonById(contentId: string): Lesson | undefined {
  return LESSONS.find((l) => l.contentId === contentId);
}

export function getLessonsByModule(moduleId: string): Lesson[] {
  return LESSONS.filter((l) => l.moduleId === moduleId);
}

export function getModules(): ModuleInfo[] {
  return MODULES;
}

export function getModuleById(moduleId: string): ModuleInfo | undefined {
  return MODULE_BY_ID[moduleId];
}

export function getModulesWithLessons(): ModuleInfo[] {
  const ids = new Set(LESSONS.map((l) => l.moduleId));
  return MODULES.filter((m) => ids.has(m.id));
}

/** Lesson berikutnya dalam urutan kurikulum (lintas modul). */
export function getNextLesson(contentId: string): Lesson | undefined {
  const idx = LESSONS.findIndex((l) => l.contentId === contentId);
  return idx >= 0 ? LESSONS[idx + 1] : undefined;
}

export type ObjectiveMeta = {
  id: string;
  text: string;
  moduleId: string;
  lessonId: string;
  lessonTitle: string;
};

export const OBJECTIVES: ObjectiveMeta[] = LESSONS.flatMap((lesson) =>
  lesson.objectives.map((o) => ({
    id: o.id,
    text: o.text,
    moduleId: lesson.moduleId,
    lessonId: lesson.contentId,
    lessonTitle: lesson.title,
  })),
);

export const OBJECTIVE_INDEX: ReadonlyMap<string, ObjectiveMeta> = new Map(OBJECTIVES.map((o) => [o.id, o]));
