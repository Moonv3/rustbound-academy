"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Flame,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Menu,
  Repeat2,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import type { LearnerPrefs } from "@/lib/db/schema";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
};

export function AcademyShell({
  user,
  prefs: initialPrefs,
  totalXp,
  dueReviews,
  rankName,
  streak,
  children,
}: {
  user: { displayName: string; email: string };
  prefs: LearnerPrefs;
  totalXp: number;
  dueReviews: number;
  rankName: string;
  streak: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  // Nilai preferensi dari server dipakai ulang saat prop berubah (mis. setelah router.refresh()),
  // tanpa efek sinkronisasi setState.
  const [prefsState, setPrefsState] = useState<{ base: LearnerPrefs; value: LearnerPrefs }>({
    base: initialPrefs,
    value: initialPrefs,
  });
  const prefs = prefsState.base === initialPrefs ? prefsState.value : initialPrefs;
  const setPrefs = (updater: LearnerPrefs | ((prev: LearnerPrefs) => LearnerPrefs)) => {
    setPrefsState((state) => {
      const current = state.base === initialPrefs ? state.value : initialPrefs;
      return { base: initialPrefs, value: typeof updater === "function" ? updater(current) : updater };
    });
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontScale = prefs.fontScale;
    root.dataset.reducedMotion = prefs.reducedMotion ? "true" : "false";
    return () => {
      delete root.dataset.fontScale;
      delete root.dataset.reducedMotion;
    };
  }, [prefs.fontScale, prefs.reducedMotion]);

  const navItems: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/kurikulum", label: "Kurikulum", icon: BookOpen },
    { href: "/skill-map", label: "Peta Skill", icon: MapPinned },
    { href: "/review", label: "Review", icon: Repeat2, badge: dueReviews },
    { href: "/profil", label: "Profil & Pengaturan", icon: Settings },
  ];

  async function patchPrefs(patch: Partial<LearnerPrefs>) {
    const optimistic = { ...prefs, ...patch };
    setPrefs(optimistic);
    try {
      const res = await fetch("/api/prefs", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("gagal");
    } catch {
      setPrefs((prev) => ({ ...prev, ...patch, ...(patch.focusMode !== undefined ? { focusMode: prefs.focusMode } : {}) }));
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* tetap arahkan ke beranda */
    }
    router.push("/");
    router.refresh();
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const nav = (
    <nav aria-label="Navigasi akademi" className="flex flex-1 flex-col gap-1">
      {navItems.map((item) => {
        const active = isActive(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              active
                ? "border border-aqua-400/40 bg-aqua-500/15 text-aqua-200 shadow-[inset_3px_0_0_0_var(--color-aqua-400)]"
                : "border border-transparent text-fog-300 hover:bg-night-700/60 hover:text-fog-100"
            }`}
          >
            <Icon aria-hidden className="h-4.5 w-4.5 shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[0.7rem] font-bold text-gold-200" aria-label={`${item.badge} review jatuh tempo`}>
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const sidebarInner = (
    <>
      <div>
        <Link href="/dashboard" className="flex items-center gap-2.5 rounded-lg" onClick={() => setMenuOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-aqua-400 to-aqua-700 text-night-950">
            <ShieldCheck aria-hidden className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-base font-bold text-fog-100">Rustbound Academy</span>
            <span className="block text-[0.65rem] uppercase tracking-[0.16em] text-aqua-300">Chronicles of the Borrow Checker</span>
          </span>
        </Link>
      </div>

      {nav}

      <div className="space-y-3">
        <div className="rounded-2xl border border-night-600/70 bg-night-900/70 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 font-display text-base font-bold text-night-950">
              {user.displayName.trim().charAt(0).toUpperCase() || "P"}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-fog-100">{user.displayName}</p>
              <p className="truncate text-xs text-fog-400">{rankName}</p>
            </div>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-night-950/60 px-2 py-1.5">
              <dt className="text-[0.65rem] uppercase tracking-wider text-fog-400">Total XP</dt>
              <dd className="font-mono text-sm font-bold text-gold-200">{totalXp.toLocaleString("id-ID")}</dd>
            </div>
            <div className="rounded-lg bg-night-950/60 px-2 py-1.5">
              <dt className="text-[0.65rem] uppercase tracking-wider text-fog-400">Streak</dt>
              <dd className="font-mono text-sm font-bold text-aqua-200">{streak} hari</dd>
            </div>
          </dl>
        </div>
        <button type="button" onClick={handleLogout} disabled={loggingOut} className="btn btn-ghost btn-sm w-full justify-start">
          <LogOut aria-hidden className="h-4 w-4" />
          {loggingOut ? "Keluar..." : "Keluar dari akademi"}
        </button>
      </div>
    </>
  );

  return (
    <div
      className="academy-shell grid min-h-screen grid-cols-1 lg:grid-cols-[16.5rem_minmax(0,1fr)]"
      data-focus={prefs.focusMode ? "true" : "false"}
    >
      <aside className="academy-sidebar sticky top-0 hidden h-screen flex-col gap-6 overflow-y-auto border-r border-night-700/60 bg-night-950/80 p-4 backdrop-blur lg:flex">
        {sidebarInner}
      </aside>

      {menuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[19rem] max-w-[88vw] flex-col gap-6 overflow-y-auto border-r border-night-600 bg-night-950 p-4 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <span className="sr-only">Menu navigasi</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="btn btn-outline btn-sm ml-auto"
                aria-label="Tutup menu navigasi"
              >
                <X aria-hidden className="h-4 w-4" />
              </button>
            </div>
            {sidebarInner}
          </div>
        </div>
      ) : null}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="academy-topbar sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-night-700/60 bg-night-950/85 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="btn btn-outline btn-sm lg:hidden"
              aria-label="Buka menu navigasi"
            >
              <Menu aria-hidden className="h-4 w-4" />
            </button>
            <span className="font-display text-sm font-bold text-fog-100 lg:hidden">Rustbound Academy</span>
            <nav aria-label="Remah roti" className="hidden items-center gap-1.5 text-sm text-fog-400 lg:flex">
              <Sparkles aria-hidden className="h-4 w-4 text-gold-300" />
              <span>Akademi</span>
              <span aria-hidden>/</span>
              <span className="text-fog-200">
                {pathname === "/dashboard"
                  ? "Dashboard"
                  : pathname.startsWith("/kurikulum")
                    ? "Kurikulum"
                    : pathname.startsWith("/modul")
                      ? "Modul"
                      : pathname.startsWith("/pelajaran")
                        ? "Ruang Belajar"
                        : pathname.startsWith("/skill-map")
                          ? "Peta Skill"
                          : pathname.startsWith("/review")
                            ? "Review"
                            : pathname.startsWith("/profil")
                              ? "Profil"
                              : "Akademi"}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <span className="chip hidden sm:inline-flex" title="Total XP">
              <Star aria-hidden className="h-3.5 w-3.5 text-gold-300" />
              <span className="font-mono">{totalXp.toLocaleString("id-ID")} XP</span>
            </span>
            <span className="chip hidden md:inline-flex" title="Streak belajar">
              <Flame aria-hidden className="h-3.5 w-3.5 text-ember-400" />
              <span className="font-mono">{streak} hari</span>
            </span>
            <button
              type="button"
              onClick={() => patchPrefs({ focusMode: !prefs.focusMode })}
              className={`btn btn-sm ${prefs.focusMode ? "btn-primary" : "btn-outline"}`}
              aria-pressed={prefs.focusMode}
              title="Mode fokus menyembunyikan sidebar agar kamu hanya melihat materi"
            >
              <Sparkles aria-hidden className="h-4 w-4" />
              <span className="hidden sm:inline">{prefs.focusMode ? "Mode Fokus: aktif" : "Mode Fokus"}</span>
              <span className="sm:hidden">Fokus</span>
            </button>
          </div>
        </header>

        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
