import { z } from "zod";

export const SCHEMA_VERSION = "1.0" as const;

export const ACTIVITY_STAGES = [
  "precheck",
  "predict",
  "investigate",
  "modify",
  "make",
  "guided",
  "independent",
  "mastery",
  "review",
] as const;
export type ActivityStage = (typeof ACTIVITY_STAGES)[number];

export const STAGE_LABELS: Record<ActivityStage, string> = {
  precheck: "Pra-cek",
  predict: "Predict",
  investigate: "Investigate",
  modify: "Modify",
  make: "Make",
  guided: "Latihan terbimbing",
  independent: "Tantangan mandiri",
  mastery: "Mastery check",
  review: "Review",
};

export const VISUALS = [
  "terminal",
  "machine",
  "academy",
  "path",
  "scroll",
  "guardian",
  "map",
  "treasury",
  "storm",
  "architect",
  "expedition",
  "lighthouse",
  "portal",
  "spark",
] as const;
export type PanelVisual = (typeof VISUALS)[number];

const idSchema = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9][a-z0-9._-]*$/i, "ID hanya boleh huruf, angka, titik, dash, underscore");

const codeBlockSchema = z.object({
  source: z.string().min(1),
  caption: z.string().optional(),
  language: z.string().default("rust"),
});

const calloutSchema = z.object({
  tone: z.enum(["tip", "warning", "note"]),
  title: z.string().min(1),
  body: z.string().min(1),
});

const baseFields = {
  id: idSchema,
  stage: z.enum(ACTIVITY_STAGES),
  title: z.string().min(2),
  prompt: z.string().min(2),
  xp: z.number().int().min(0).max(80).optional(),
  hints: z.array(z.string().min(1)).max(4).optional(),
};

export const quizActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("quiz"),
  options: z.array(z.string().min(1)).min(2).max(5),
  correctIndex: z.number().int().min(0),
  optionFeedback: z.array(z.string()).optional(),
  explanation: z.string().min(1),
});

export const predictionActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("prediction"),
  code: z.string().min(1),
  language: z.string().default("rust"),
  options: z.array(z.string().min(1)).min(2).max(5),
  correctIndex: z.number().int().min(0),
  optionFeedback: z.array(z.string()).optional(),
  explanation: z.string().min(1),
  requireReason: z.boolean().default(true),
});

export const parsonsActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("parsons"),
  language: z.enum(["rust", "pseudocode", "text"]).default("rust"),
  lines: z.array(z.string().min(1)).min(3).max(8),
  explanation: z.string().min(1),
});

export const codeTestActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("code-test"),
  starterCode: z.string().min(1),
  hiddenTests: z.string().min(1),
  publicExamples: z.array(z.string().min(1)).min(1),
  workedSolution: z.string().min(1),
  hints: z.array(z.string().min(1)).min(1).max(4),
});

export const codeRunActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("code-run"),
  starterCode: z.string().min(1),
  examples: z
    .array(
      z.object({
        name: z.string().min(1),
        stdin: z.string(),
        expectedStdout: z.string(),
      }),
    )
    .min(1),
  hiddenCases: z
    .array(
      z.object({
        name: z.string().min(1),
        stdin: z.string(),
        expectedStdout: z.string(),
      }),
    )
    .min(1),
  workedSolution: z.string().min(1),
  hints: z.array(z.string().min(1)).min(1).max(4),
});

export const explainActivitySchema = z.object({
  ...baseFields,
  kind: z.literal("explain"),
  placeholder: z.string().optional(),
  minLength: z.number().int().min(10).max(2000).default(40),
  checklist: z.array(z.string().min(1)).min(1).max(5),
  sampleAnswer: z.string().optional(),
});

export const activitySchema = z.discriminatedUnion("kind", [
  quizActivitySchema,
  predictionActivitySchema,
  parsonsActivitySchema,
  codeTestActivitySchema,
  codeRunActivitySchema,
  explainActivitySchema,
]);

export type Activity = z.infer<typeof activitySchema>;
export type ActivityKind = Activity["kind"];
export type QuizActivity = z.infer<typeof quizActivitySchema>;
export type PredictionActivity = z.infer<typeof predictionActivitySchema>;
export type ParsonsActivity = z.infer<typeof parsonsActivitySchema>;
export type CodeTestActivity = z.infer<typeof codeTestActivitySchema>;
export type CodeRunActivity = z.infer<typeof codeRunActivitySchema>;
export type ExplainActivity = z.infer<typeof explainActivitySchema>;
export type CodeActivity = CodeTestActivity | CodeRunActivity;

export const objectiveSchema = z.object({
  id: idSchema,
  text: z.string().min(5),
});

export const storyPanelSchema = z.object({
  id: idSchema,
  title: z.string().min(1),
  visual: z.enum(VISUALS),
  caption: z.string().min(1),
  alt: z.string().min(1),
  dialogue: z
    .array(
      z.object({
        speaker: z.string().min(1),
        text: z.string().min(1),
        side: z.enum(["left", "right"]).default("left"),
      }),
    )
    .default([]),
});

export const conceptSectionSchema = z.object({
  heading: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).default([]),
  bullets: z.array(z.string().min(1)).optional(),
  code: codeBlockSchema.optional(),
  callout: calloutSchema.optional(),
});

export const workedStepSchema = z.object({
  subgoal: z.string().min(1),
  explanation: z.string().min(1),
  code: z.string().optional(),
});

export const reviewItemSchema = z.object({
  conceptId: idSchema,
  label: z.string().min(1),
  activity: activitySchema,
});

export const lessonSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION),
  contentId: idSchema,
  moduleId: z.string().regex(/^M\d{1,2}$/),
  version: z.number().int().min(1),
  order: z.number().int().min(1),
  title: z.string().min(3),
  subtitle: z.string().min(3),
  estimatedMinutes: z.number().int().min(5).max(240),
  objectives: z.array(objectiveSchema).min(1).max(6),
  prerequisites: z.array(z.string()).default([]),
  story: z.object({
    arcTitle: z.string().min(1),
    panels: z.array(storyPanelSchema).min(1).max(4),
  }),
  concept: z.object({
    sections: z.array(conceptSectionSchema).min(1),
    glossary: z.array(z.object({ term: z.string().min(1), definition: z.string().min(1) })).min(1),
  }),
  workedExample: z.object({
    title: z.string().min(1),
    problem: z.string().min(1),
    steps: z.array(workedStepSchema).min(1),
    pitfall: z.object({ title: z.string().min(1), explanation: z.string().min(1) }).optional(),
  }),
  activities: z.array(activitySchema).min(2),
  reflection: z.object({
    prompt: z.string().min(5),
    placeholder: z.string().optional(),
    minLength: z.number().int().min(10).max(2000).default(40),
  }),
  reviews: z.array(reviewItemSchema).min(1),
  ownershipLab: z.boolean().optional(),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type Objective = z.infer<typeof objectiveSchema>;
export type StoryPanel = z.infer<typeof storyPanelSchema>;
export type ConceptSection = z.infer<typeof conceptSectionSchema>;
export type ReviewItem = z.infer<typeof reviewItemSchema>;

export const moduleSchema = z.object({
  id: z.string().regex(/^M\d{1,2}$/),
  order: z.number().int().min(0),
  stage: z.enum(["I", "II", "III", "IV", "ADV"]),
  stageName: z.string().min(1),
  arc: z.string().min(1),
  title: z.string().min(1),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  workloadHours: z.string().min(1),
  icon: z.enum(VISUALS),
  badge: z.string().optional(),
});

export type ModuleInfo = z.infer<typeof moduleSchema>;

export const reviewScheduleActivitySchema = z.object({
  activityId: idSchema,
  conceptId: idSchema,
});
