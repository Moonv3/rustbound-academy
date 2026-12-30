import { redirect } from "next/navigation";
import { AcademyShell } from "@/components/AcademyShell";
import { getSessionUser } from "@/lib/auth";
import { getDashboardData, getProfileData } from "@/lib/queries";

export default async function AcademyLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const [dashboard, profile] = await Promise.all([getDashboardData(user.id), getProfileData(user.id)]);
  return (
    <AcademyShell
      user={{ displayName: user.displayName, email: user.email }}
      prefs={profile.prefs}
      totalXp={dashboard.totalXp}
      dueReviews={dashboard.dueReviews}
      rankName={dashboard.rank.current.name}
      streak={dashboard.streak}
    >
      {children}
    </AcademyShell>
  );
}
