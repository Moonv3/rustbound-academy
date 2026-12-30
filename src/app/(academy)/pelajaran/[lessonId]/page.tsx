import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LessonWorkspace } from "@/components/lesson/LessonWorkspace";
import { LESSONS, getLessonById } from "@/content/index";
import { getSessionUser } from "@/lib/auth";
import { getLessonPageData, getProfileData } from "@/lib/queries";

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getLessonById(lessonId);
  return { title: lesson ? `${lesson.title} · ${lesson.moduleId}` : "Pelajaran" };
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect("/masuk");
  const { lessonId } = await params;
  const data = await getLessonPageData(user.id, lessonId);
  if (!data) notFound();
  const profile = await getProfileData(user.id);
  const lessonTitles: Record<string, string> = Object.fromEntries(LESSONS.map((l) => [l.contentId, l.title]));

  return (
    <LessonWorkspace
      lesson={data.publicLesson}
      progress={data.progress}
      moduleTitle={data.module.title}
      nextLesson={data.nextLesson ? { contentId: data.nextLesson.contentId, title: data.nextLesson.title } : null}
      prevLesson={data.prevLesson ? { contentId: data.prevLesson.contentId, title: data.prevLesson.title } : null}
      lessonTitles={lessonTitles}
      showTranscripts={profile.prefs.showTranscripts}
    />
  );
}
