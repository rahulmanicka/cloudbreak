import type { Metadata } from "next";
import { starter } from "@/content/cove";
import { suggestBreak } from "@/content/breaks";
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

// Reads the login cookie, so never prerender it (builds have no SESSION_SECRET).
export const dynamic = "force-dynamic";

export default async function CovePage() {
  const user = await currentUser();
  const today = user && dayKey(new Date(), user.tz);
  const cravings: Record<string, number> = {};
  const logs: Record<string, boolean> = {};
  const amounts: Record<string, boolean> = {};
  const done = new Set<string>();
  let activities: string[] = [];
  let checkinDays = 0;

  if (user) {
    const d = await db();
    const [checkins, progress, collected] = await Promise.all([
      d.collection("checkins").find({ userId: user._id }).project({ day: 1, used: 1, less: 1, level: 1 }).toArray(),
      d.collection("lessonProgress").find({ userId: user._id }).project({ lessonSlug: 1 }).toArray(),
      d.collection("breaks").distinct<string>("id", { userId: user._id }),
    ]);
    activities = collected;
    checkinDays = new Set(checkins.map(c => c.day)).size;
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
      firstVisit={!!user && !user.coveTourSeen}
      saved={user?.cove ?? starter}
      earned={{ activities, lessons: LESSONS.filter(l => done.has(l.slug)).length }}
      checkins={checkinDays}
      suggested={suggestBreak(activities, user?.interests ?? []).id}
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
