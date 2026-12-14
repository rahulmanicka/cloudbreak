import { notFound } from "next/navigation";
import { lessonBySlug, LESSONS } from "@/content/lessons";
import { currentUser } from "@/lib/session";
import { db } from "@/lib/db";
import { LessonPlayer } from "./LessonPlayer";

export default async function LessonPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const lesson = lessonBySlug((await params).slug);
  if (!lesson) notFound();
  const user = await currentUser();
  const completed = user ? await (await db()).collection("lessonProgress")
    .find({ userId: user._id }).project({ lessonSlug: 1 }).toArray() : [];
  const done = new Set(completed.map((d) => d.lessonSlug));
  const index = LESSONS.indexOf(lesson);
  const rest = LESSONS.slice(index + 1);
  const next = user ? [...rest, ...LESSONS.slice(0, index)].find((l) => !done.has(l.slug)) : rest[0];

  return (
    <LessonPlayer key={lesson.slug} lesson={lesson} number={index + 1}
      practice={!user} fromCove={(await searchParams).from === "cove"}
      nextLesson={next ? { title: next.title, slug: next.slug } : null} />
  );
}
