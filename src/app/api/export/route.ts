import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  achievements,
  activityAttempts,
  activityCompletions,
  learnerProfiles,
  learningEvents,
  lessonProgress,
  masteryEvidence,
  masteryRecords,
  reviewSchedules,
  users,
  xpTransactions,
} from "@/lib/db/schema";

/** Ekspor seluruh data belajar pengguna sebagai JSON (hak portabilitas data). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const db = await getDb();
  const [account] = await db
    .select({ id: users.id, email: users.email, displayName: users.displayName, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);
  const [profile] = await db.select().from(learnerProfiles).where(eq(learnerProfiles.userId, user.id)).limit(1);
  const progress = await db.select().from(lessonProgress).where(eq(lessonProgress.userId, user.id));
  const attempts = await db.select().from(activityAttempts).where(eq(activityAttempts.userId, user.id));
  const completions = await db.select().from(activityCompletions).where(eq(activityCompletions.userId, user.id));
  const mastery = await db.select().from(masteryRecords).where(eq(masteryRecords.userId, user.id));
  const evidence = await db.select().from(masteryEvidence).where(eq(masteryEvidence.userId, user.id));
  const xp = await db.select().from(xpTransactions).where(eq(xpTransactions.userId, user.id));
  const badges = await db.select().from(achievements).where(eq(achievements.userId, user.id));
  const reviews = await db.select().from(reviewSchedules).where(eq(reviewSchedules.userId, user.id));
  const events = await db.select().from(learningEvents).where(eq(learningEvents.userId, user.id));

  const payload = {
    exportedAt: new Date().toISOString(),
    account: account ?? null,
    profile: profile ? { locale: profile.locale, prefs: profile.prefs, updatedAt: profile.updatedAt } : null,
    lessonProgress: progress,
    activityAttempts: attempts,
    activityCompletions: completions,
    masteryRecords: mastery,
    masteryEvidence: evidence,
    xpTransactions: xp,
    achievements: badges,
    reviewSchedules: reviews,
    learningEvents: events,
  };
  const filename = `rustbound-data-${new Date().toISOString().slice(0, 10)}.json`;
  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
