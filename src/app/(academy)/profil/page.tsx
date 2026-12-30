import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldCheck, Sparkles, Target, Trophy } from "lucide-react";
import { DangerZone } from "@/components/DangerZone";
import { ProfileSettings } from "@/components/ProfileSettings";
import { OBJECTIVES } from "@/content/index";
import { getSessionUser } from "@/lib/auth";
import { getDashboardData, getProfileData } from "@/lib/queries";
import { RANKS } from "@/lib/progress";

export const metadata: Metadata = { title: "Profil & Pengaturan" };

export default async function ProfilPage() {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const [profile, dashboard] = await Promise.all([getProfileData(user.id), getDashboardData(user.id)]);
  const initial = user.displayName.trim().charAt(0).toUpperCase() || "P";
  const memberSince = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(user.createdAt));

  return (
    <div className="space-y-8">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-aqua-300">Akun & preferensi</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-fog-100 sm:text-4xl">Profil & Pengaturan</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
          Atur kenyamanan membaca, kelola data belajarmu, dan lihat ringkasan bukti yang sudah kamu kumpulkan.
        </p>
      </header>

      <section className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center" aria-label="Identitas">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 font-display text-2xl font-bold text-night-950">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl font-bold text-fog-100">{user.displayName}</h2>
          <p className="mt-0.5 truncate text-sm text-fog-400">{user.email}</p>
          <p className="mt-1 text-xs text-fog-400">Bergabung sejak {memberSince}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip chip-gold">
            <Trophy aria-hidden className="h-3.5 w-3.5" /> {dashboard.rank.current.name}
          </span>
          <span className="chip chip-teal">
            <Sparkles aria-hidden className="h-3.5 w-3.5" /> {dashboard.totalXp.toLocaleString("id-ID")} XP
          </span>
        </div>
      </section>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-4">
          <dt className="text-xs text-fog-400">Pelajaran selesai</dt>
          <dd className="mt-1 font-display text-2xl font-bold text-fog-100">
            {profile.lessonsCompleted}
            <span className="text-base font-normal text-fog-400"> / {dashboard.lessonsAvailable}</span>
          </dd>
        </div>
        <div className="card p-4">
          <dt className="text-xs text-fog-400">Tujuan dikuasai (L3+)</dt>
          <dd className="mt-1 font-display text-2xl font-bold text-fog-100">
            {dashboard.masteryLevel3Plus}
            <span className="text-base font-normal text-fog-400"> / {OBJECTIVES.length}</span>
          </dd>
        </div>
        <div className="card p-4">
          <dt className="text-xs text-fog-400">Percobaan aktivitas</dt>
          <dd className="mt-1 font-display text-2xl font-bold text-fog-100">{profile.attemptsCount}</dd>
        </div>
        <div className="card p-4">
          <dt className="text-xs text-fog-400">Refleksi tertulis</dt>
          <dd className="mt-1 font-display text-2xl font-bold text-fog-100">{profile.reflectionsCount}</dd>
        </div>
      </dl>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <ProfileSettings prefs={profile.prefs} />

        <div className="space-y-6">
          <section className="card p-6" aria-labelledby="pangkat-heading">
            <h2 id="pangkat-heading" className="flex items-center gap-2 font-display text-xl font-bold text-fog-100">
              <Trophy aria-hidden className="h-5 w-5 text-gold-300" /> Tangga peringkat
            </h2>
            <p className="mt-1 text-xs text-fog-400">XP hanya diberikan atas bukti belajar yang tercatat server.</p>
            <ol className="mt-4 space-y-2">
              {RANKS.map((rank) => {
                const current = rank.id === dashboard.rank.current.id;
                const reached = dashboard.totalXp >= rank.minXp;
                return (
                  <li
                    key={rank.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${
                      current
                        ? "border-gold-400/50 bg-gold-400/10"
                        : reached
                          ? "border-aqua-500/25 bg-aqua-500/5"
                          : "border-night-700 bg-night-950/40"
                    }`}
                  >
                    <span>
                      <span className={`font-semibold ${current ? "text-gold-100" : reached ? "text-fog-100" : "text-fog-400"}`}>
                        {rank.name}
                      </span>
                      {current ? <span className="ml-2 text-xs text-gold-200">· peringkatmu</span> : null}
                      <span className="mt-0.5 block text-xs text-fog-400">{rank.description}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-fog-300">{rank.minXp} XP</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="card p-6" aria-labelledby="privasi-heading">
            <h2 id="privasi-heading" className="flex items-center gap-2 font-display text-xl font-bold text-fog-100">
              <ShieldCheck aria-hidden className="h-5 w-5 text-aqua-300" /> Data & privasimu
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-fog-300">
              Semua progres, jawaban, dan refleksi tersimpan di database akademi ini. Kamu dapat mengunduh salinannya atau menghapus akun kapan saja.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <a href="/api/export" className="btn btn-outline btn-sm justify-start" download>
                <ArrowRight aria-hidden className="h-4 w-4 rotate-90" /> Unduh seluruh data belajarku (JSON)
              </a>
              <Link href="/skill-map" className="btn btn-ghost btn-sm justify-start">
                <Target aria-hidden className="h-4 w-4" /> Lihat peta skill lengkap
              </Link>
            </div>
          </section>
        </div>
      </div>

      <DangerZone />
    </div>
  );
}
