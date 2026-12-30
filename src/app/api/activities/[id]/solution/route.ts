import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { revealSolution } from "@/lib/grading";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  const { id } = await params;
  try {
    const result = await revealSolution(user.id, id);
    if (!result.ok) return NextResponse.json(result, { status: 404 });
    return NextResponse.json(result);
  } catch (error) {
    console.error("solution reveal error", error);
    return NextResponse.json({ ok: false, error: "Gagal membuka solusi contoh." }, { status: 500 });
  }
}
