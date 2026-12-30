import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { submitActivity, type SubmissionInput } from "@/lib/grading";

const MAX_BODY_BYTES = 40_000;

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });

  const length = Number(request.headers.get("content-length") ?? "0");
  if (length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "Kiriman terlalu besar." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const input: SubmissionInput = {};
  if (typeof raw.choice === "number") input.choice = raw.choice;
  if (typeof raw.reason === "string") input.reason = raw.reason.slice(0, 2000);
  if (Array.isArray(raw.order) && raw.order.every((n) => typeof n === "number")) input.order = raw.order as number[];
  if (typeof raw.source === "string") input.source = raw.source;
  if (typeof raw.text === "string") input.text = raw.text.slice(0, 6000);
  if (typeof raw.hintsRevealed === "number") input.hintsRevealed = raw.hintsRevealed;

  const { id } = await params;
  try {
    const outcome = await submitActivity(user.id, id, input);
    if (!outcome.ok) {
      return NextResponse.json(outcome, { status: outcome.code === "NOT_FOUND" ? 404 : 400 });
    }
    return NextResponse.json(outcome);
  } catch (error) {
    console.error("activity submit error", error);
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan di server saat menilai jawaban. Coba lagi." },
      { status: 500 },
    );
  }
}
