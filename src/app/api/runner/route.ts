import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { checkRust, validateSource } from "@/lib/runner";

/**
 * Pemeriksaan kompilasi cepat untuk tombol "Periksa kompilasi" di Code Lab.
 * Tidak pernah menjalankan program dan tidak pernah menilai aktivitas.
 */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, error: "Silakan masuk terlebih dahulu." }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format permintaan tidak valid." }, { status: 400 });
  }
  const raw = (body ?? {}) as Record<string, unknown>;
  const invalid = validateSource(raw.source);
  if (invalid) return NextResponse.json({ ok: false, error: invalid }, { status: 400 });
  const mode = raw.mode === "lib" ? "lib" : raw.mode === "bin" || raw.mode === undefined ? "bin" : null;
  if (!mode) return NextResponse.json({ ok: false, error: "Mode pemeriksaan tidak valid." }, { status: 400 });

  try {
    const result = await checkRust(raw.source as string, mode);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    console.error("runner check error", error);
    return NextResponse.json({ ok: false, error: "Runner gagal memeriksa kode." }, { status: 500 });
  }
}
