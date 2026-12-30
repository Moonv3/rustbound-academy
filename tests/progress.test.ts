import { describe, expect, it } from "vitest";
import {
  BADGES,
  RANKS,
  REVIEW_INTERVALS,
  addDays,
  computeStreak,
  dayKey,
  firstReviewDue,
  nextReview,
  rankForXp,
} from "@/lib/progress";

describe("penjadwal review berjarak", () => {
  const now = new Date("2026-05-10T08:00:00.000Z");

  it("review pertama setelah mastery jatuh tempo +1 hari di langkah 0", () => {
    const due = firstReviewDue(now);
    expect(due.step).toBe(0);
    expect(due.intervalDays).toBe(1);
    expect(due.dueAt.getTime()).toBe(addDays(now, 1).getTime());
  });

  it("jawaban benar menaikkan langkah mengikuti interval 1 → 3 → 7 → 14 → 30 hari lalu tetap 30", () => {
    expect(REVIEW_INTERVALS).toEqual([1, 3, 7, 14, 30]);
    let step = 0;
    const expected = [3, 7, 14, 30, 30];
    for (const days of expected) {
      const next = nextReview(step, true, now);
      step = next.step;
      expect(next.intervalDays).toBe(days);
      expect(next.dueAt.getTime()).toBe(addDays(now, days).getTime());
    }
    expect(step).toBe(4);
  });

  it("jawaban benar pertama dari langkah 0 menghasilkan langkah 1 (+3 hari)", () => {
    const next = nextReview(0, true, now);
    expect(next).toMatchObject({ step: 1, intervalDays: 3 });
  });

  it("jawaban salah selalu mengembalikan jadwal ke langkah 0 (+1 hari)", () => {
    for (const step of [0, 1, 2, 3, 4]) {
      const next = nextReview(step, false, now);
      expect(next.step).toBe(0);
      expect(next.intervalDays).toBe(1);
      expect(next.dueAt.getTime()).toBe(addDays(now, 1).getTime());
    }
  });
});

describe("peringkat berbasis XP", () => {
  it("memetakan ambang XP ke peringkat yang benar", () => {
    expect(rankForXp(0).current.id).toBe("pemula");
    expect(rankForXp(99).current.id).toBe("pemula");
    expect(rankForXp(99).next?.id).toBe("perintis");
    expect(rankForXp(100).current.id).toBe("perintis");
    expect(rankForXp(300).current.id).toBe("akademisi-muda");
    expect(rankForXp(600).current.id).toBe("penjelajah");
    expect(rankForXp(1000).current.id).toBe("arsitek");
    expect(rankForXp(1600).current.id).toBe("master");
    expect(rankForXp(1600).next).toBeNull();
    expect(rankForXp(1600).progress).toBe(1);
  });

  it("ambang peringkat berurutan naik", () => {
    for (let i = 1; i < RANKS.length; i++) {
      expect(RANKS[i].minXp).toBeGreaterThan(RANKS[i - 1].minXp);
    }
  });

  it("kemajuan dihitung proporsional di antara dua peringkat", () => {
    expect(rankForXp(50).progress).toBeCloseTo(0.5);
    expect(rankForXp(200).progress).toBeCloseTo(0.5);
  });
});

describe("streak belajar", () => {
  const today = new Date(2026, 4, 10, 9, 0, 0);

  it("menghitung hari beruntun yang berakhir hari ini", () => {
    const days = [new Date(2026, 4, 8), new Date(2026, 4, 9), new Date(2026, 4, 10)].map(dayKey);
    expect(computeStreak(days, today)).toBe(3);
  });

  it("tetap menghitung streak yang berakhir kemarin", () => {
    const days = [new Date(2026, 4, 8), new Date(2026, 4, 9)].map(dayKey);
    expect(computeStreak(days, today)).toBe(2);
  });

  it("streak putus bila kemarin dan hari ini sama-sama tidak ada aktivitas", () => {
    const days = [new Date(2026, 4, 7), new Date(2026, 4, 8)].map(dayKey);
    expect(computeStreak(days, today)).toBe(0);
  });

  it("tanpa riwayat berarti streak 0", () => {
    expect(computeStreak([], today)).toBe(0);
  });
});

describe("definisi lencana", () => {
  it("memiliki id unik", () => {
    const ids = BADGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("penjaga-ownership");
  });
});
