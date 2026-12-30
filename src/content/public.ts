import type {
  Activity,
  ActivityKind,
  ActivityStage,
  ConceptSection,
  Lesson,
  Objective,
  ParsonsActivity,
  StoryPanel,
} from "./schema";

/** Versi aktivitas yang aman dikirim ke browser: tanpa jawaban, umpan balik, hidden test, atau solusi. */
export type PublicActivity =
  | {
      id: string;
      kind: "quiz";
      stage: ActivityStage;
      title: string;
      prompt: string;
      xp: number;
      options: string[];
      hints?: string[];
    }
  | {
      id: string;
      kind: "prediction";
      stage: ActivityStage;
      title: string;
      prompt: string;
      xp: number;
      code: string;
      language: string;
      options: string[];
      requireReason: boolean;
      hints?: string[];
    }
  | {
      id: string;
      kind: "parsons";
      stage: ActivityStage;
      title: string;
      prompt: string;
      xp: number;
      language: "rust" | "pseudocode" | "text";
      blocks: { index: number; text: string }[];
      hints?: string[];
    }
  | {
      id: string;
      kind: "code-test" | "code-run";
      stage: ActivityStage;
      title: string;
      prompt: string;
      xp: number;
      starterCode: string;
      publicExamples?: string[];
      examples?: { name: string; stdin: string; expectedStdout: string }[];
      hints: string[];
    }
  | {
      id: string;
      kind: "explain";
      stage: ActivityStage;
      title: string;
      prompt: string;
      xp: number;
      placeholder?: string;
      minLength: number;
      checklist: string[];
    };

export type PublicLesson = {
  contentId: string;
  moduleId: string;
  version: number;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  objectives: Objective[];
  prerequisites: string[];
  story: { arcTitle: string; panels: StoryPanel[] };
  concept: { sections: ConceptSection[]; glossary: { term: string; definition: string }[] };
  workedExample: Lesson["workedExample"];
  activities: PublicActivity[];
  reflection: Lesson["reflection"];
  ownershipLab: boolean;
};

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mengacak urutan blok Parsons secara deterministik, dan memastikan tidak identik dengan urutan benar. */
export function shuffleParsons(activity: Pick<ParsonsActivity, "id" | "lines">): { index: number; text: string }[] {
  const blocks = activity.lines.map((text, index) => ({ index, text }));
  const rand = mulberry32(hashSeed(activity.id));
  for (let i = blocks.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
  }
  const isIdentity = blocks.every((b, i) => b.index === i);
  if (isIdentity && blocks.length > 1) {
    return [...blocks.slice(1), blocks[0]];
  }
  return blocks;
}

export function defaultXp(kind: ActivityKind, stage: ActivityStage): number {
  if (stage === "precheck") return 0;
  if (stage === "review") return 6;
  if (stage === "mastery") return 30;
  switch (kind) {
    case "prediction":
      return 10;
    case "parsons":
      return 15;
    case "code-test":
    case "code-run":
      return stage === "independent" || stage === "make" ? 30 : 15;
    case "explain":
      return stage === "independent" ? 25 : 15;
    case "quiz":
      return 12;
  }
}

export function activityXp(activity: Activity): number {
  return activity.xp ?? defaultXp(activity.kind, activity.stage);
}

export function sanitizeActivity(activity: Activity): PublicActivity {
  const base = {
    id: activity.id,
    stage: activity.stage,
    title: activity.title,
    prompt: activity.prompt,
    xp: activityXp(activity),
  };
  switch (activity.kind) {
    case "quiz":
      return { ...base, kind: "quiz", options: activity.options, hints: activity.hints };
    case "prediction":
      return {
        ...base,
        kind: "prediction",
        code: activity.code,
        language: activity.language,
        options: activity.options,
        requireReason: activity.requireReason,
        hints: activity.hints,
      };
    case "parsons":
      return {
        ...base,
        kind: "parsons",
        language: activity.language,
        blocks: shuffleParsons(activity),
        hints: activity.hints,
      };
    case "code-test":
      return {
        ...base,
        kind: "code-test",
        starterCode: activity.starterCode,
        publicExamples: activity.publicExamples,
        hints: activity.hints,
      };
    case "code-run":
      return {
        ...base,
        kind: "code-run",
        starterCode: activity.starterCode,
        examples: activity.examples,
        hints: activity.hints,
      };
    case "explain":
      return {
        ...base,
        kind: "explain",
        placeholder: activity.placeholder,
        minLength: activity.minLength,
        checklist: activity.checklist,
      };
  }
}

export function toPublicLesson(lesson: Lesson): PublicLesson {
  return {
    contentId: lesson.contentId,
    moduleId: lesson.moduleId,
    version: lesson.version,
    order: lesson.order,
    title: lesson.title,
    subtitle: lesson.subtitle,
    estimatedMinutes: lesson.estimatedMinutes,
    objectives: lesson.objectives,
    prerequisites: lesson.prerequisites,
    story: lesson.story,
    concept: lesson.concept,
    workedExample: lesson.workedExample,
    activities: lesson.activities.map(sanitizeActivity),
    reflection: lesson.reflection,
    ownershipLab: Boolean(lesson.ownershipLab),
  };
}
