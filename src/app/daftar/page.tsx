import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Daftar" };

export default async function DaftarPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <AuthShell
      title="Mulai dari nol, tanpa rasa malu"
      subtitle="Buat akun gratis. Tidak perlu pengalaman pemrograman—hanya rasa ingin tahu. Progresmu tersimpan otomatis."
    >
      <AuthForm mode="daftar" next={next} />
    </AuthShell>
  );
}
