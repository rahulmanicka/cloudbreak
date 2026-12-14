import type { Metadata } from "next";
import { LESSONS } from "@/content/lessons";
import { quittingInfo } from "@/content/quitting";
import { db } from "@/lib/db";
import { dayKey, quitProgress } from "@/lib/progress";
import { currentUser } from "@/lib/session";
import { Cove } from "./Cove";
import "./cove.css";

export const metadata: Metadata = {
  title: "The Cove · Cloudbreak",
  robots: { index: false },
};

export default async function CovePage() {
  const user = await currentUser();
  const today = user && dayKey(new Date(), user.tz);
  const cravings: Record<string, number> = {};
  const logs: Record<string, boolean> = {};
  const amounts: Record<string, boolean> = {};
  const done = new Set<string>();

  if (user) {
    const d = await db();
    const [checkins, progress] = await Promise.all([
      d.collection("checkins").find({ userId: user._id }).project({ day: 1, used: 1, less: 1, level: 1 }).toArray(),
      d.collection("lessonProgress").find({ userId: user._id }).project({ lessonSlug: 1 }).toArray(),
    ]);
    for (const { day, level, used, less } of checkins) {
      if (used === true && typeof less === "boolean") amounts[day] = less;
      if (typeof level === "number") cravings[day] = level;
      if (typeof used === "boolean") logs[day] = used;
    }
    for (const { lessonSlug } of progress) done.add(lessonSlug);
  }

  const next = LESSONS.find((l) => !done.has(l.slug));
  const goal = user && today && quitProgress(
    user.quitDate ? dayKey(user.quitDate, user.tz) : null, today, logs, user.weeklySpendCents,
  );
  return (
    <Cove
      lesson={next ? { slug: next.slug, title: next.title, art: next.art } : null}
      journal={user && today && goal ? {
        today, logs, cravings, amounts,
        item: quittingInfo(user.quitting).item,
        plan: {
          days: goal.days, until: goal.until, savedCents: goal.saved,
          weeklyCents: user.weeklySpendCents ?? 0, freeLabel: quittingInfo(user.quitting).free,
        },
      } : null}
    />
  );
}
