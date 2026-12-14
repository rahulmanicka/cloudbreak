import { LESSONS } from "@/content/lessons";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { LessonShelf } from "./LessonShelf";

export default async function LearnPath() {
  const user = await currentUser();
  const completed = user
    ? await (await db())
        .collection("lessonProgress")
        .find({ userId: user._id })
        .project({ lessonSlug: 1 })
        .toArray()
    : [];
  const done = new Set(completed.map((d) => d.lessonSlug));
  return (
    <LessonShelf
      signedIn={!!user}
      lessons={LESSONS.map(({ slug, title, quiz, cards }, index) => ({
        slug, title, number: index + 1, finished: done.has(slug), questions: quiz.length,
        topics: cards.map(({ title }) => title).join(" "),
      }))}
    />
  );
}
