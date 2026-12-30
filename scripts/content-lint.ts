import { ACTIVITY_INDEX, LESSONS, OBJECTIVE_INDEX } from "../src/content/index";

const problems: string[] = [];
const warnings: string[] = [];

function check(condition: unknown, message: string) {
  if (!condition) problems.push(message);
}

for (const lesson of LESSONS) {
  for (const prereq of lesson.prerequisites) {
    check(OBJECTIVE_INDEX.has(prereq), `${lesson.contentId}: prasyarat tidak dikenal "${prereq}"`);
  }
  const reviewConcepts = new Set<string>();
  for (const review of lesson.reviews) {
    check(!reviewConcepts.has(review.conceptId), `${lesson.contentId}: conceptId review ganda "${review.conceptId}"`);
    reviewConcepts.add(review.conceptId);
    check(review.activity.stage === "review", `${review.activity.id}: aktivitas review harus berstage "review"`);
  }
  const stages = new Set(lesson.activities.map((a) => a.stage));
  check(stages.has("mastery"), `${lesson.contentId}: tidak punya aktivitas mastery`);
  check(stages.has("precheck"), `${lesson.contentId}: tidak punya aktivitas precheck`);
  check(
    lesson.activities.some((a) => a.kind === "code-test" || a.kind === "code-run") || lesson.moduleId === "M0" || lesson.moduleId === "M1",
    `${lesson.contentId}: tidak punya latihan kode Rust`,
  );

  for (const activity of [...lesson.activities, ...lesson.reviews.map((r) => r.activity)]) {
    check(activity.hints === undefined || activity.hints.length <= 4, `${activity.id}: hints melebihi 4`);
    if (activity.kind === "quiz" || activity.kind === "prediction") {
      check(
        activity.correctIndex >= 0 && activity.correctIndex < activity.options.length,
        `${activity.id}: correctIndex di luar jangkauan`,
      );
      if (activity.optionFeedback) {
        check(
          activity.optionFeedback.length === activity.options.length,
          `${activity.id}: jumlah optionFeedback (${activity.optionFeedback.length}) tidak sama dengan opsi (${activity.options.length})`,
        );
      } else {
        warnings.push(`${activity.id}: tidak punya optionFeedback`);
      }
      check(new Set(activity.options).size === activity.options.length, `${activity.id}: ada opsi duplikat`);
    }
    if (activity.kind === "parsons") {
      check(new Set(activity.lines).size === activity.lines.length, `${activity.id}: ada baris Parsons duplikat`);
    }
    if (activity.kind === "code-test") {
      check(activity.hiddenTests.includes("#[test]"), `${activity.id}: hiddenTests tidak berisi #[test]`);
      check(activity.hiddenTests.includes("assert"), `${activity.id}: hiddenTests tidak berisi assert`);
    }
    if (activity.kind === "code-run") {
      check(activity.examples.length > 0 && activity.hiddenCases.length > 0, `${activity.id}: contoh atau kasus tersembunyi kosong`);
    }
  }
}

const sample = ACTIVITY_INDEX.get("m5-guided-1");
check(sample && sample.activity.kind === "code-test", "Indeks aktivitas gagal menemukan m5-guided-1");

console.log(`Content lint: ${LESSONS.length} pelajaran, ${ACTIVITY_INDEX.size} aktivitas diperiksa.`);
for (const warning of warnings) console.warn(`  [peringatan] ${warning}`);
for (const problem of problems) console.error(`  [MASALAH] ${problem}`);
if (problems.length > 0) {
  console.error(`\n${problems.length} masalah ditemukan.`);
  process.exit(1);
}
console.log("Semua pemeriksaan konten lolos.");
