import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { AuthShell } from "@/components/AuthShell";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Masuk" };

export default async function MasukPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <AuthShell
      title="Selamat datang kembali, Penjelajah"
      subtitle="Masuk untuk melanjutkan pelajaran, mengambil review yang jatuh tempo, dan melihat peta skill-mu."
    >
      <AuthForm mode="masuk" next={next} />
    </AuthShell>
  );
}
