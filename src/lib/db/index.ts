import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import { mkdirSync } from "node:fs";
import path from "node:path";
import * as schema from "./schema";

export type Database = PgliteDatabase<typeof schema>;

const INIT_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'learner',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  id text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS learner_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  locale text NOT NULL DEFAULT 'id',
  prefs jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL,
  status text NOT NULL DEFAULT 'in_progress',
  last_step integer NOT NULL DEFAULT 0,
  reflection text,
  reflection_at timestamptz,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS activity_attempts (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_id text NOT NULL,
  lesson_id text NOT NULL,
  kind text NOT NULL,
  stage text NOT NULL,
  submission jsonb,
  passed boolean NOT NULL DEFAULT false,
  score integer,
  result jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS activity_attempts_user_idx ON activity_attempts (user_id, activity_id, created_at);
CREATE TABLE IF NOT EXISTS activity_completions (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_id text NOT NULL,
  lesson_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, activity_id)
);
CREATE TABLE IF NOT EXISTS mastery_records (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  objective_id text NOT NULL,
  level integer NOT NULL DEFAULT 0,
  assessed_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, objective_id)
);
CREATE TABLE IF NOT EXISTS mastery_evidence (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  objective_id text NOT NULL,
  kind text NOT NULL,
  ref_id text,
  detail jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS xp_transactions (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount integer NOT NULL,
  reason text NOT NULL,
  idempotency_key text NOT NULL UNIQUE,
  source_attempt_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS xp_user_idx ON xp_transactions (user_id, created_at);
CREATE TABLE IF NOT EXISTS achievements (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id text NOT NULL,
  earned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);
CREATE TABLE IF NOT EXISTS review_schedules (
  id uuid PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id text NOT NULL,
  lesson_id text NOT NULL,
  activity_id text NOT NULL,
  label text NOT NULL,
  step integer NOT NULL DEFAULT 0,
  interval_days integer NOT NULL DEFAULT 1,
  due_at timestamptz NOT NULL,
  last_result text,
  last_reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, concept_id)
);
CREATE INDEX IF NOT EXISTS review_user_due_idx ON review_schedules (user_id, due_at);
CREATE TABLE IF NOT EXISTS learning_events (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  context jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS learning_events_user_idx ON learning_events (user_id, created_at);
`;

async function createDatabase(): Promise<Database> {
  const dataDir = process.env.PGLITE_DATA_DIR ?? path.join(process.cwd(), ".data", "rustbound");
  if (dataDir !== "memory://") {
    mkdirSync(dataDir, { recursive: true });
  }
  const client = new PGlite(dataDir);
  await client.waitReady;
  await client.exec(INIT_SQL);
  return drizzle(client, { schema });
}

const globalForDb = globalThis as unknown as { __rustboundDb?: Promise<Database> };

/** Satu instance PGlite per proses. Dipakai oleh Server Components, route handler, dan script. */
export function getDb(): Promise<Database> {
  if (!globalForDb.__rustboundDb) {
    globalForDb.__rustboundDb = createDatabase();
  }
  return globalForDb.__rustboundDb;
}

export async function closeDb(): Promise<void> {
  if (globalForDb.__rustboundDb) {
    const db = await globalForDb.__rustboundDb;
    const client = (db as unknown as { $client?: { close: () => Promise<void> } }).$client;
    await client?.close();
    globalForDb.__rustboundDb = undefined;
  }
}

export { schema };
