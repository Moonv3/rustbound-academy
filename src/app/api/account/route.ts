import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { destroyCurrentSession, getSessionUser, SESSION_COOKIE } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { learningEvents, users } from "@/lib/db/schema";

/** Menghapus akun dan seluruh data belajar pengguna (hak penghapusan data). */
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  try {
    await destroyCurrentSession();
    const db = await getDb();
    // learning_events memakai ON DELETE SET NULL; hapus eksplisit agar tidak ada sisa data pengguna.
    await db.delete(learningEvents).where(eq(learningEvents.userId, user.id));
    await db.delete(users).where(eq(users.id, user.id));
  } catch (error) {
    console.error("account delete error", error);
    return NextResponse.json({ ok: false, error: "Akun gagal dihapus. Coba lagi." }, { status: 500 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
  });
  return response;
}
