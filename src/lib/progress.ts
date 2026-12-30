/** Logika progres murni (tanpa database) agar mudah diuji. */

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

export type ReviewTransition = {
  /** Indeks interval untuk jadwal berikutnya. 0 berarti besok, 4 berarti 30 hari lagi. */
  step: number;
  intervalDays: number;
  dueAt: Date;
};

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

/**
 * Jadwal review setelah mastery: +1 hari.
 * Review benar: maju ke interval berikutnya (1 → 3 → 7 → 14 → 30 hari, lalu tetap 30).
 * Review salah: kembali ke langkah 0 (+1 hari).
 */
export function nextReview(currentStep: number, correct: boolean, now: Date = new Date()): ReviewTransition {
  let step: number;
  if (correct) {
    step = Math.min(Math.max(currentStep, 0) + 1, REVIEW_INTERVALS.length - 1);
  } else {
    step = 0;
  }
  const intervalDays = REVIEW_INTERVALS[step];
  return { step, intervalDays, dueAt: addDays(now, intervalDays) };
}

export function firstReviewDue(now: Date = new Date()): { step: number; intervalDays: number; dueAt: Date } {
  return { step: 0, intervalDays: REVIEW_INTERVALS[0], dueAt: addDays(now, REVIEW_INTERVALS[0]) };
}

export type Rank = {
  id: string;
  name: string;
  minXp: number;
  description: string;
};

export const RANKS: Rank[] = [
  { id: "pemula", name: "Pemula", minXp: 0, description: "Baru membuka gerbang akademi." },
  { id: "perintis", name: "Perintis", minXp: 100, description: "Mulai membuktikan pemahaman lewat bukti." },
  { id: "akademisi-muda", name: "Akademisi Muda", minXp: 300, description: "Fondasi bahasa Rust mulai terbentuk." },
  { id: "penjelajah", name: "Penjelajah", minXp: 600, description: "Terbiasa dengan aturan kepemilikan dan compiler." },
  { id: "arsitek", name: "Arsitek", minXp: 1000, description: "Menyusun program yang lebih besar dengan disiplin." },
  { id: "master", name: "Master Rustbound", minXp: 1600, description: "Menguasai inti bahasa dan siap membangun aplikasi nyata." },
];

export function rankForXp(xp: number): { current: Rank; next: Rank | null; progress: number } {
  let current = RANKS[0];
  for (const rank of RANKS) {
    if (xp >= rank.minXp) current = rank;
  }
  const next = RANKS.find((r) => r.minXp > xp) ?? null;
  const progress = next
    ? Math.min(1, Math.max(0, (xp - current.minXp) / (next.minXp - current.minXp)))
    : 1;
  return { current, next, progress };
}

/** Level mastery 0–4. */
export const MASTERY_LEVELS = [
  { level: 0, label: "Belum dinilai", short: "—" },
  { level: 1, label: "Mengenali", short: "L1" },
  { level: 2, label: "Menerapkan dengan panduan", short: "L2" },
  { level: 3, label: "Menguasai mandiri", short: "L3" },
  { level: 4, label: "Menguasai + refleksi", short: "L4" },
] as const;

export const MASTERY_META: Record<number, { label: string; short: string; description: string }> = {
  0: { label: "Belum dinilai", short: "—", description: "Belum ada bukti." },
  1: { label: "Mengenali", short: "L1", description: "Menjawab benar pada latihan awal." },
  2: { label: "Menerapkan dengan panduan", short: "L2", description: "Lulus latihan terbimbing." },
  3: { label: "Menguasai mandiri", short: "L3", description: "Lulus mastery check." },
  4: { label: "Menguasai + refleksi", short: "L4", description: "Lulus mastery check dan menulis refleksi." },
};

export type BadgeDefinition = {
  id: string;
  name: string;
  description: string;
  icon: "sparkles" | "book" | "shield" | "target" | "repeat" | "pen";
};

export const BADGES: BadgeDefinition[] = [
  { id: "langkah-pertama", name: "Langkah Pertama", description: "Menyelesaikan aktivitas ber-XP pertamamu.", icon: "sparkles" },
  { id: "mastery-pertama", name: "Bukti Pertama", description: "Lulus satu mastery check.", icon: "target" },
  { id: "refleksi-pertama", name: "Pikiran Jernih", description: "Menuntaskan satu pelajaran dengan refleksi.", icon: "book" },
  { id: "penjaga-ownership", name: "Penjaga Kontrak", description: "Menuntaskan pelajaran Hukum Suci Ownership.", icon: "shield" },
  { id: "penjelas", name: "Penjelas", description: "Menyelesaikan tiga aktivitas menjelaskan (explain).", icon: "pen" },
  { id: "review-pertama", name: "Pengulang Tekun", description: "Menyelesaikan review pertamamu.", icon: "repeat" },
];

export function slugifyEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Mengubah tanggal menjadi kunci hari lokal (YYYY-MM-DD) untuk menghitung streak. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Menghitung streak hari belajar beruntun yang berakhir hari ini atau kemarin. */
export function computeStreak(activeDays: Iterable<string>, now: Date = new Date()): number {
  const days = new Set(activeDays);
  let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!days.has(dayKey(cursor))) {
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
    if (!days.has(dayKey(cursor))) return 0;
  }
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 24 * 60 * 60 * 1000);
  }
  return streak;
}
