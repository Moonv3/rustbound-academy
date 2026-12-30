import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { DEFAULT_PREFS, learnerProfiles, type LearnerPrefs } from "@/lib/db/schema";

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const db = await getDb();
  const [profile] = await db.select().from(learnerProfiles).where(eq(learnerProfiles.userId, user.id)).limit(1);
  const current: LearnerPrefs = { ...DEFAULT_PREFS, ...(profile?.prefs ?? {}) };
  const next: LearnerPrefs = {
    fontScale: raw.fontScale === "besar" || raw.fontScale === "normal" ? raw.fontScale : current.fontScale,
    reducedMotion: typeof raw.reducedMotion === "boolean" ? raw.reducedMotion : current.reducedMotion,
    focusMode: typeof raw.focusMode === "boolean" ? raw.focusMode : current.focusMode,
    showTranscripts: typeof raw.showTranscripts === "boolean" ? raw.showTranscripts : current.showTranscripts,
  };
  const now = new Date();
  if (profile) {
    await db.update(learnerProfiles).set({ prefs: next, updatedAt: now }).where(eq(learnerProfiles.userId, user.id));
  } else {
    await db.insert(learnerProfiles).values({ userId: user.id, prefs: next, updatedAt: now });
  }
  return NextResponse.json({ ok: true, prefs: next });
}
