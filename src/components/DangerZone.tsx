"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, TriangleAlert } from "lucide-react";

export function DangerZone() {
  const router = useRouter();
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canDelete = confirmText.trim().toUpperCase() === "HAPUS";

  async function handleDelete() {
    if (!canDelete) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!json.ok) {
        setError(json.error ?? "Akun gagal dihapus.");
        setDeleting(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Coba lagi.");
      setDeleting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-ember-400/35 bg-ember-500/5 p-6" aria-labelledby="hapus-akun-heading">
      <h2 id="hapus-akun-heading" className="flex items-center gap-2 font-display text-xl font-bold text-ember-100">
        <TriangleAlert aria-hidden className="h-5 w-5 text-ember-300" /> Hapus akun
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-fog-300">
        Tindakan ini permanen. Seluruh data belajar—progres, percobaan, XP, lencana, jadwal review, refleksi, dan catatan sesi—akan dihapus dari database dan tidak dapat dikembalikan. Unduh ekspor datamu terlebih dahulu bila perlu.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="konfirmasi-hapus" className="text-sm font-semibold text-fog-200">
            Ketik <span className="font-mono text-ember-200">HAPUS</span> untuk mengonfirmasi
          </label>
          <input
            id="konfirmasi-hapus"
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            autoComplete="off"
            className="mt-1.5 w-full rounded-xl border border-night-600 bg-night-950/70 px-3.5 py-2.5 text-sm text-fog-100 outline-none placeholder:text-fog-500 focus:border-ember-400 focus:ring-2 focus:ring-ember-400/30"
            placeholder="HAPUS"
          />
        </div>
        <button
          type="button"
          onClick={handleDelete}
          disabled={!canDelete || deleting}
          className="btn btn-sm border border-ember-400/60 bg-ember-500/20 text-ember-100 hover:bg-ember-500/30 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 aria-hidden className="h-4 w-4" />
          {deleting ? "Menghapus..." : "Hapus akun secara permanen"}
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 text-sm text-ember-200">
          {error}
        </p>
      ) : null}
    </section>
  );
}
