import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/password";
import { slugifyEmail } from "@/lib/progress";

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
  if (!email || !password) {
    return NextResponse.json({ ok: false, error: "Email dan kata sandi wajib diisi." }, { status: 400 });
  }
  try {
    const db = await getDb();
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    // Selalu jalankan verifikasi tiruan singkat bila user tidak ada agar respons tidak mudah ditebak.
    const valid = user ? verifyPassword(password, user.passwordHash) : verifyPassword(password, "scrypt$00$00");
    if (!user || !valid) {
      return NextResponse.json({ ok: false, error: "Email atau kata sandi salah." }, { status: 401 });
    }
    const session = await createSession(user.id);
    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, displayName: user.displayName },
    });
    response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions(session.expiresAt));
    return response;
  } catch (error) {
    console.error("login error", error);
    return NextResponse.json({ ok: false, error: "Masuk gagal. Coba lagi sebentar lagi." }, { status: 500 });
  }
}
