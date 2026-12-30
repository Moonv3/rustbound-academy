import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getActivityEntry, getLessonById } from "@/content/index";
import { askMentor, getMentorConfig, type MentorMessage } from "@/lib/ai";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { learningEvents } from "@/lib/db/schema";

type HistoryItem = { role: "user" | "assistant"; content: string };

/**
 * AI Mentor bersifat opsional dan tidak pernah menjadi penilai.
 * Konteks yang dikirim ke model hanya judul/tujuan/konsep/aktivitas — tanpa jawaban, hidden test, atau solusi.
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
  const lessonId = typeof raw.lessonId === "string" ? raw.lessonId : "";
  const activityId = typeof raw.activityId === "string" ? raw.activityId : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  const hintsRevealed = typeof raw.hintsRevealed === "number" ? Math.max(0, Math.floor(raw.hintsRevealed)) : 0;

  const lesson = getLessonById(lessonId);
  if (!lesson) return NextResponse.json({ ok: false, error: "Pelajaran tidak ditemukan." }, { status: 404 });
  if (message.length < 2) return NextResponse.json({ ok: false, error: "Tulis pertanyaanmu terlebih dahulu." }, { status: 400 });
  if (message.length > 1500) return NextResponse.json({ ok: false, error: "Pertanyaan terlalu panjang (maksimal 1500 karakter)." }, { status: 400 });

  let activity = activityId ? getActivityEntry(activityId)?.activity : undefined;
  if (activity && activityId && !lesson.activities.some((a) => a.id === activityId)) {
    activity = undefined;
  }
  const hints = activity?.hints ?? [];

  const history: HistoryItem[] = [];
  if (Array.isArray(raw.history)) {
    for (const item of raw.history.slice(-6)) {
      if (!item || typeof item !== "object") continue;
      const h = item as Record<string, unknown>;
      if ((h.role === "user" || h.role === "assistant") && typeof h.content === "string") {
        history.push({ role: h.role, content: h.content.slice(0, 1500) });
      }
    }
  }

  try {
    const db = await getDb();
    await db.insert(learningEvents).values({
      id: randomUUID(),
      userId: user.id,
      eventType: "mentor_question",
      context: { lessonId, activityId: activity?.id ?? null, mode: getMentorConfig() ? "ai" : "static" },
    });
  } catch (error) {
    console.error("mentor event log error", error);
  }

  const config = getMentorConfig();
  if (!config) {
    // Mode statis: tidak ada panggilan jaringan. Kembalikan petunjuk statis atau pertanyaan pemandu.
    let reply: string;
    if (hints.length > 0) {
      const index = Math.min(hintsRevealed, hints.length - 1);
      reply = `AI Mentor belum diaktifkan di server ini, jadi aku memakai petunjuk statis. Petunjuk ${index + 1} dari ${hints.length}: ${hints[index]}`;
    } else {
      reply = `AI Mentor belum diaktifkan di server ini. Sambil menunggu, coba langkah berikut: baca ulang tujuan pelajaran "${lesson.title}", tuliskan apa yang kamu pahami tentang "${activity?.title ?? lesson.objectives[0]?.text ?? lesson.title}", lalu jelaskan bagian mana yang masih membingungkan.`;
    }
    return NextResponse.json({ ok: true, mode: "static", reply });
  }

  const context = [
    `Pelajaran: ${lesson.title} (${lesson.moduleId}, ${lesson.contentId}).`,
    `Tujuan pelajaran: ${lesson.objectives.map((o) => o.text).join(" | ")}`,
    `Konsep yang sudah dibaca pengguna: ${lesson.concept.sections.map((s) => s.heading).join("; ")}.`,
    activity
      ? `Aktivitas saat ini: ${activity.title} (${activity.kind}, tahap ${activity.stage}). Instruksi: ${activity.prompt}`
      : "Pengguna tidak sedang berada di aktivitas tertentu.",
    hints.length > 0 ? `Petunjuk bertingkat yang tersedia untuk pengguna: ${hints.length} tingkat. Jangan menuliskan semuanya; beri satu langkah berpikir.` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const messages: MentorMessage[] = [
    ...history,
    { role: "user", content: message },
  ];

  // Konteks dikirim sebagai pesan sistem tambahan yang tidak bisa diubah klien.
  const result = await askMentor(messages, context);
  if (!result.ok) {
    return NextResponse.json({ ok: false, mode: "ai", error: result.error }, { status: 502 });
  }
  return NextResponse.json({ ok: true, mode: "ai", reply: result.reply });
}
