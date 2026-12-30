import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { createSession, registerUser, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, PASSWORD_MIN_LENGTH } from "@/lib/password";
import { isValidEmail, slugifyEmail } from "@/lib/progress";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Permintaan tidak valid." }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;
  const email = typeof data.email === "string" ? slugifyEmail(data.email) : "";
  const password = typeof data.password === "string" ? data.password : "";
  const displayName = typeof data.displayName === "string" ? data.displayName.trim() : "";

  if (!isValidEmail(email)) {
    return NextResponse.json({ ok: false, error: "Format email tidak valid." }, { status: 400 });
  }
  if (displayName.length < 2 || displayName.length > 60) {
    return NextResponse.json({ ok: false, error: "Nama panggilan harus 2–60 karakter." }, { status: 400 });
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return NextResponse.json(
      { ok: false, error: `Kata sandi minimal ${PASSWORD_MIN_LENGTH} karakter.` },
      { status: 400 },
    );
  }
  if (password.length > 200) {
    return NextResponse.json({ ok: false, error: "Kata sandi terlalu panjang." }, { status: 400 });
  }

  try {
    const db = await getDb();
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ ok: false, error: "Email ini sudah terdaftar. Silakan masuk." }, { status: 409 });
    }
    const user = await registerUser({ email, displayName, passwordHash: hashPassword(password) });
    const session = await createSession(user.id);
    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, displayName: user.displayName },
    });
    response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
    return response;
  } catch (error) {
    console.error("register error", error);
    return NextResponse.json({ ok: false, error: "Pendaftaran gagal. Coba lagi sebentar lagi." }, { status: 500 });
  }
}
