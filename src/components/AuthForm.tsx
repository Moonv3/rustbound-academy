"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, User } from "lucide-react";

type Mode = "masuk" | "daftar";

export function AuthForm({ mode, next }: { mode: Mode; next?: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "daftar";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(isRegister ? { displayName, email, password } : { email, password }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Terjadi kesalahan. Coba lagi.");
        setLoading(false);
        return;
      }
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server. Periksa koneksimu lalu coba lagi.");
      setLoading(false);
    }
  }

  const otherHref = `${isRegister ? "/masuk" : "/daftar"}${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error ? (
        <div role="alert" className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      {isRegister ? (
        <div>
          <label htmlFor="displayName" className="label">
            Nama panggilan
          </label>
          <div className="relative">
            <User aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fog-400" />
            <input
              id="displayName"
              name="displayName"
              type="text"
              autoComplete="nickname"
              required
              minLength={2}
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="input pl-9"
              placeholder="Misalnya: Kael"
            />
          </div>
        </div>
      ) : null}

      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <div className="relative">
          <Mail aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fog-400" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input pl-9"
            placeholder="nama@contoh.id"
          />
        </div>
      </div>

      <div>
        <label htmlFor="password" className="label">
          Kata sandi
        </label>
        <div className="relative">
          <LockKeyhole aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fog-400" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={isRegister ? "new-password" : "current-password"}
            required
            minLength={isRegister ? 8 : 1}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input pl-9 pr-11"
            placeholder={isRegister ? "Minimal 8 karakter" : "Kata sandimu"}
            aria-describedby={isRegister ? "password-hint" : undefined}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-fog-400 hover:bg-night-700/60 hover:text-fog-100"
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={showPassword}
          >
            {showPassword ? <EyeOff aria-hidden className="h-4 w-4" /> : <Eye aria-hidden className="h-4 w-4" />}
          </button>
        </div>
        {isRegister ? (
          <p id="password-hint" className="mt-1.5 text-xs text-fog-400">
            Gunakan minimal 8 karakter. Kata sandi di-hash dengan scrypt sebelum disimpan.
          </p>
        ) : null}
      </div>

      <button type="submit" className="btn btn-primary w-full text-base" disabled={loading}>
        {loading ? <LoaderCircle aria-hidden className="h-4 w-4 animate-spin" /> : null}
        {loading ? "Memproses..." : isRegister ? "Buat akun & mulai belajar" : "Masuk ke akademi"}
        {!loading ? <ArrowRight aria-hidden className="h-4 w-4" /> : null}
      </button>

      <p className="text-center text-sm text-fog-400">
        {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link href={otherHref} className="font-semibold text-aqua-300 underline decoration-aqua-400/40 underline-offset-4 hover:text-aqua-200">
          {isRegister ? "Masuk di sini" : "Daftar gratis"}
        </Link>
      </p>
    </form>
  );
}
