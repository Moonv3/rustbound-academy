import { pgTable, uuid, text, integer, boolean, timestamp, jsonb, primaryKey, index } from "drizzle-orm/pg-core";

export type LearnerPrefs = {
  fontScale: "normal" | "besar";
  reducedMotion: boolean;
  focusMode: boolean;
  showTranscripts: boolean;
};

export const DEFAULT_PREFS: LearnerPrefs = {
  fontScale: "normal",
  reducedMotion: false,
  focusMode: false,
  showTranscripts: true,
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("learner"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const learnerProfiles = pgTable("learner_profiles", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  locale: text("locale").notNull().default("id"),
  prefs: jsonb("prefs").$type<LearnerPrefs>().notNull().default(DEFAULT_PREFS),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id").notNull(),
    status: text("status").$type<"in_progress" | "completed">().notNull().default("in_progress"),
    lastStep: integer("last_step").notNull().default(0),
    reflection: text("reflection"),
    reflectionAt: timestamp("reflection_at", { withTimezone: true, mode: "date" }),
    startedAt: timestamp("started_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.lessonId] })],
);

export const activityAttempts = pgTable(
  "activity_attempts",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    activityId: text("activity_id").notNull(),
    lessonId: text("lesson_id").notNull(),
    kind: text("kind").notNull(),
    stage: text("stage").notNull(),
    submission: jsonb("submission").$type<Record<string, unknown> | null>(),
    passed: boolean("passed").notNull().default(false),
    score: integer("score"),
    result: jsonb("result").$type<Record<string, unknown> | null>(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("activity_attempts_user_idx").on(t.userId, t.activityId, t.createdAt)],
);

export const activityCompletions = pgTable(
  "activity_completions",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    activityId: text("activity_id").notNull(),
    lessonId: text("lesson_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.activityId] })],
);

export const masteryRecords = pgTable(
  "mastery_records",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    objectiveId: text("objective_id").notNull(),
    level: integer("level").notNull().default(0),
    assessedAt: timestamp("assessed_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.objectiveId] })],
);

export const masteryEvidence = pgTable("mastery_evidence", {
  id: uuid("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  objectiveId: text("objective_id").notNull(),
  kind: text("kind").notNull(),
  refId: text("ref_id"),
  detail: jsonb("detail").$type<Record<string, unknown> | null>(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
});

export const xpTransactions = pgTable(
  "xp_transactions",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    reason: text("reason").notNull(),
    idempotencyKey: text("idempotency_key").notNull().unique(),
    sourceAttemptId: uuid("source_attempt_id"),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("xp_user_idx").on(t.userId, t.createdAt)],
);

export const achievements = pgTable(
  "achievements",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeId: text("badge_id").notNull(),
    earnedAt: timestamp("earned_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.badgeId] })],
);

export const reviewSchedules = pgTable(
  "review_schedules",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    conceptId: text("concept_id").notNull(),
    lessonId: text("lesson_id").notNull(),
    activityId: text("activity_id").notNull(),
    label: text("label").notNull(),
    step: integer("step").notNull().default(0),
    intervalDays: integer("interval_days").notNull().default(1),
    dueAt: timestamp("due_at", { withTimezone: true, mode: "date" }).notNull(),
    lastResult: text("last_result").$type<"correct" | "incorrect" | null>(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("review_user_due_idx").on(t.userId, t.dueAt)],
);

export const learningEvents = pgTable(
  "learning_events",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    eventType: text("event_type").notNull(),
    context: jsonb("context").$type<Record<string, unknown> | null>(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow(),
  },
  (t) => [index("learning_events_user_idx").on(t.userId, t.createdAt)],
);
