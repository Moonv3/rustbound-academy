import { describe, expect, it } from "vitest";
import { LESSONS } from "@/content/index";
import { activityXp, sanitizeActivity, shuffleParsons, toPublicLesson } from "@/content/public";

const FORBIDDEN_KEYS = [
  "correctIndex",
  "optionFeedback",
  "explanation",
  "hiddenTests",
  "workedSolution",
  "sampleAnswer",
  "hiddenCases",
];

describe("sanitasi konten untuk browser", () => {
  it("tidak pernah mengirim kunci jawaban, umpan balik, tes tersembunyi, atau solusi", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        const serialized = JSON.stringify(sanitizeActivity(activity));
        for (const key of FORBIDDEN_KEYS) {
          expect(serialized, `${activity.id} membocorkan ${key}`).not.toContain(`"${key}"`);
        }
        expect(serialized, `${activity.id} membocorkan modul tes`).not.toContain("__rb_hidden_tests");
      }
    }
  });

  it("pelajaran publik tetap memuat materi bacaan dan cerita", () => {
    for (const lesson of LESSONS) {
      const publicLesson = toPublicLesson(lesson);
      expect(publicLesson.concept.sections.length).toBeGreaterThan(0);
      expect(publicLesson.workedExample.steps.length).toBeGreaterThan(0);
      expect(publicLesson.story.panels.length).toBeGreaterThan(0);
      const serialized = JSON.stringify(publicLesson);
      expect(serialized).not.toContain("__rb_hidden_tests");
    }
  });

  it("hanya menyimpan field yang diizinkan untuk setiap jenis aktivitas", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        const clean = JSON.parse(JSON.stringify(sanitizeActivity(activity))) as Record<string, unknown>;
        const keys = Object.keys(clean).sort();
        const base = ["id", "kind", "prompt", "stage", "title", "xp"];
        switch (activity.kind) {
          case "quiz":
            expect(keys).toEqual([...base, "options"].sort());
            break;
          case "prediction":
            expect(keys).toEqual([...base, "code", "language", "options", "requireReason"].sort());
            break;
          case "parsons":
            expect(keys).toEqual([...base, "blocks", "language"].sort());
            break;
          case "code-test":
            expect(keys).toEqual([...base, "hints", "publicExamples", "starterCode"].sort());
            break;
          case "code-run":
            expect(keys).toEqual([...base, "examples", "hints", "starterCode"].sort());
            break;
          case "explain":
            expect(keys.every((k) => [...base, "checklist", "minLength", "placeholder"].includes(k))).toBe(true);
            break;
        }
      }
    }
  });

  it("blok Parsons diacak secara deterministik dan tidak pernah identik dengan urutan benar", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        if (activity.kind !== "parsons") continue;
        const first = shuffleParsons(activity);
        const second = shuffleParsons(activity);
        expect(first).toEqual(second);
        expect(first.map((b) => b.index).sort((a, b) => a - b)).toEqual(activity.lines.map((_, i) => i));
        expect(first.some((b, i) => b.index !== i)).toBe(true);
      }
    }
  });

  it("contoh publik aktivitas code-test tetap tersedia", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        if (activity.kind !== "code-test") continue;
        const clean = sanitizeActivity(activity);
        expect(clean.kind).toBe("code-test");
        if (clean.kind === "code-test") {
          expect(clean.publicExamples?.length).toBeGreaterThan(0);
          expect(clean.starterCode).toBe(activity.starterCode);
        }
      }
    }
  });

  it("contoh code-run hanya memuat kasus publik, bukan kasus tersembunyi", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        if (activity.kind !== "code-run") continue;
        const clean = sanitizeActivity(activity);
        if (clean.kind !== "code-run") throw new Error("jenis salah");
        expect(clean.examples).toEqual(activity.examples);
        expect(clean.examples?.length).toBe(activity.examples.length);
      }
    }
  });

  it("XP default mengikuti tahap: pra-cek 0, mastery 30, review 6", () => {
    for (const lesson of LESSONS) {
      for (const activity of lesson.activities) {
        const xp = activityXp(activity);
        if (activity.stage === "precheck") expect(xp).toBe(0);
        if (activity.stage === "mastery") expect(xp).toBe(30);
        if (activity.stage === "review") expect(xp).toBe(6);
      }
    }
  });
});
