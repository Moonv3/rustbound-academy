import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, CheckCircle2, Repeat2, Sparkles } from "lucide-react";
import { ReviewSession, type ReviewSessionItem } from "@/components/ReviewSession";
import { getSessionUser } from "@/lib/auth";
import { getReviewData } from "@/lib/queries";

export const metadata: Metadata = { title: "Review" };

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

function relativeDue(iso: string) {
  const diffMs = new Date(iso).getTime() - Date.now();
  const days = Math.ceil(diffMs / (24 * 60 * 60 * 1000));
  if (days <= 0) return "sekarang";
  if (days === 1) return "besok";
  return `${days} hari lagi`;
}

export default async function ReviewPage() {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const data = await getReviewData(user.id);

  const items: ReviewSessionItem[] = data.due
    .filter((d) => d.activity.kind === "quiz" || d.activity.kind === "prediction")
    .map((d) => {
      const activity = d.activity;
      if (activity.kind !== "quiz" && activity.kind !== "prediction") {
        throw new Error("unreachable");
      }
      return {
        scheduleId: d.scheduleId,
        activityId: activity.id,
        label: d.label,
        lessonTitle: d.lessonTitle,
        intervalDays: d.intervalDays,
        xp: activity.xp,
        kind: activity.kind,
        prompt: activity.prompt,
        options: activity.options,
        code: activity.kind === "prediction" ? activity.code : null,
        requireReason: activity.kind === "prediction" ? activity.requireReason : false,
      };
    });

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Memori jangka panjang</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Review berjadwal</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
            Mengulang materi tepat sebelum terlupakan memperkuat ingatan. Setiap jawaban benar menaikkan interval berikutnya: 1 → 3 → 7 → 14 → 30 hari. Jawaban salah mengembalikan jadwal ke besok.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="card min-w-32 p-4 text-center">
            <p className="font-display text-3xl font-bold text-gold-200">{data.due.length}</p>
            <p className="mt-0.5 text-xs text-fog-400">Jatuh tempo</p>
          </div>
          <div className="card min-w-32 p-4 text-center">
            <p className="font-display text-3xl font-bold text-aqua-200">{data.completedReviewCount}</p>
            <p className="mt-0.5 text-xs text-fog-400">Review benar</p>
          </div>
        </div>
      </header>

      <section aria-labelledby="jatuh-tempo-heading" className="space-y-4">
        <div className="flex items-center gap-2">
          <Repeat2 aria-hidden className="h-5 w-5 text-aqua-300" />
          <h2 id="jatuh-tempo-heading" className="font-display text-xl font-bold text-fog-100">
            Antrean hari ini
          </h2>
        </div>

        {items.length > 0 ? (
          <ReviewSession items={items} />
        ) : (
          <div className="card flex flex-col items-start gap-3 p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-aqua-500/15 text-aqua-200">
              <CheckCircle2 aria-hidden className="h-5 w-5" />
            </span>
            <h3 className="font-display text-lg font-bold text-fog-100">Tidak ada review yang jatuh tempo</h3>
            <p className="max-w-2xl text-sm leading-relaxed text-fog-300">
              {data.upcoming.length > 0
                ? "Semua kartu review-mu sedang menunggu di jadwal berikutnya. Kamu bisa melanjutkan pelajaran baru sementara itu."
                : "Kartu review dibuat otomatis setelah kamu lulus mastery check sebuah pelajaran. Selesaikan satu pelajaran untuk memulai siklus review."}
            </p>
            <Link href="/dashboard" className="btn btn-primary btn-sm mt-1">
              Kembali ke dashboard
            </Link>
          </div>
        )}
      </section>

      <section aria-labelledby="jadwal-berikutnya-heading" className="card p-6">
        <div className="flex items-center gap-2">
          <CalendarClock aria-hidden className="h-5 w-5 text-gold-300" />
          <h2 id="jadwal-berikutnya-heading" className="font-display text-xl font-bold text-fog-100">
            Jadwal berikutnya
          </h2>
        </div>
        <p className="mt-1 text-sm text-fog-400">
          {data.upcoming.length} kartu menunggu. Interval saat ini ditampilkan di sebelah jadwal.
        </p>
        {data.upcoming.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-night-600 px-4 py-4 text-sm text-fog-400">
            Belum ada jadwal mendatang. Lulus mastery check untuk membuat jadwal review pertamamu (+1 hari).
          </p>
        ) : (
          <ul className="mt-4 space-y-2.5">
            {data.upcoming.map((u) => (
              <li
                key={u.scheduleId}
                className="flex flex-col gap-2 rounded-xl border border-night-700 bg-night-950/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-fog-100">{u.label}</p>
                  <p className="mt-0.5 text-xs text-fog-400">
                    {u.lessonTitle} · interval {u.intervalDays} hari
                    {u.lastResult === "incorrect" ? " · diulang dari awal" : ""}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="chip">
                    <Sparkles aria-hidden className="h-3.5 w-3.5 text-gold-300" /> +6 XP saat benar
                  </span>
                  <span className="chip chip-teal" title={formatDate(u.dueAt)}>
                    {relativeDue(u.dueAt)} · {formatDate(u.dueAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
