import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { submitReflection } from "@/lib/grading";

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const text = typeof raw.text === "string" ? raw.text.slice(0, 5000) : "";
  const { lessonId } = await params;
  try {
    const result = await submitReflection(user.id, lessonId, text);
    if (!result.ok) {
      return NextResponse.json(result, { status: result.code === "NOT_FOUND" ? 404 : 400 });
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("reflection error", error);
    return NextResponse.json({ ok: false, error: "Gagal menyimpan refleksi." }, { status: 500 });
  }
}
