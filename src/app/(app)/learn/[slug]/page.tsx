import { notFound } from "next/navigation";
import { lessonBySlug } from "@/content/lessons";
import { currentUser } from "@/lib/session";
import { LessonPlayer } from "./LessonPlayer";

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const user = await currentUser();
  const lesson = lessonBySlug((await params).slug);
  if (!lesson) notFound();
  return <LessonPlayer lesson={lesson} practice={!user} />;
}
