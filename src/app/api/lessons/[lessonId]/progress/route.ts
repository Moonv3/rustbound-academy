import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { saveLessonStep } from "@/lib/grading";
import { getLessonById } from "@/content/index";

export async function POST(request: Request, { params }: { params: Promise<{ lessonId: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const { lessonId } = await params;
  if (!getLessonById(lessonId)) return NextResponse.json({ ok: false, error: "Pelajaran tidak ditemukan." }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  if (typeof raw.lastStep !== "number" || !Number.isFinite(raw.lastStep)) {
    return NextResponse.json({ ok: false, error: "Langkah tidak valid." }, { status: 400 });
  }
  try {
    await saveLessonStep(user.id, lessonId, raw.lastStep);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("progress error", error);
    return NextResponse.json({ ok: false, error: "Gagal menyimpan posisi belajar." }, { status: 500 });
  }
}
