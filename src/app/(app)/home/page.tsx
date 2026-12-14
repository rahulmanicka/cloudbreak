import { ArrowRight, ChevronRight, Compass } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { LessonArt } from "@/components/LessonArt";
import { LESSONS } from "@/content/lessons";
import { quittingInfo } from "@/content/quitting";
import { db } from "@/lib/db";
import { dayKey, quitProgress } from "@/lib/progress";
import { currentUser } from "@/lib/session";
import { LocalDate } from "./LocalDate";
import { CravingCheck } from "./CravingCheck";
import { ButtonLink } from "@/components/ui";
import { DailyLog } from "./DailyLog";
import { HabitCalendar } from "./HabitCalendar";
import { StatTiles } from "./StatTiles";

function NextSteps({ lesson }: { lesson: (typeof LESSONS)[number] | null }) {
  return (
    <section className="next-steps">
      <h2 className="mb-3 text-xl font-black">For you</h2>
      <div className="overflow-hidden rounded-card bg-white shadow-paper">
        <Link href="/play" className="step-row group">
          <Image src="/breaky/court.webp" width={80} height={64} alt="" className="size-16 rounded-control object-cover" />
          <div className="flex-1">
            <p className="text-sm font-extrabold text-sky-dark">Breaks with Breaky</p>
            <h3 className="mt-1 text-lg font-black group-hover:underline">Games & off-screen ideas</h3>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link href={lesson ? `/learn/${lesson.slug}` : "/learn"} className="step-row group">
          {lesson ? <LessonArt art={lesson.art} className="size-16 rounded-control" /> :
            <Image src="/breaky/cheer.webp" width={64} height={64} alt="" />}
          <div className="flex-1">
            <p className="text-sm font-extrabold text-sky-dark">{lesson ? "Next lesson" : "Review lessons"}</p>
            <h3 className="mt-1 text-lg font-black group-hover:underline">{lesson?.title ?? "You finished every lesson"}</h3>
          </div>
          <ChevronRight size={18} />
        </Link>
        <Link href="/sos" className="step-row group">
          <Image src="/icons/lungs.webp" width={160} height={160} alt="" className="size-16 mix-blend-multiply" />
          <div className="flex-1">
            <p className="text-sm font-extrabold text-coral-dark">Craving SOS</p>
            <h3 className="mt-1 text-lg font-black group-hover:underline">Take a 5-minute break</h3>
          </div>
          <ChevronRight size={18} />
        </Link>
      </div>
    </section>
  );
}

function DayScene({ today }: { today?: string }) {
  return (
    <div className="day-view">
      <h1 className="font-black">Today</h1>
      <p className="font-extrabold">
        {today ? new Date(today).toLocaleDateString("en-US", {
          weekday: "long", month: "long", day: "numeric", timeZone: "UTC",
        }) : <LocalDate />}
      </p>
      <Link className="btn-3d mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-black text-ink" href="/cove">
        <Compass size={18} className="text-sky-dark" /> Explore the Cove
      </Link>
    </div>
  );
}

export default async function Home() {
  const user = await currentUser();
  if (!user) {
    return (
      <div className="today-view guest">
        <DayScene />
        <div className="today-grid">
          <div className="today-panel">
            <CravingCheck />
          </div>
          <div className="plan-action">
            <ButtonLink href="/signup">Set up my quit plan <ArrowRight size={18} /></ButtonLink>
            <p className="mt-2 text-center text-sm text-ink-soft">Create an account to track days and savings.</p>
          </div>
          <NextSteps lesson={LESSONS[0]} />
        </div>
      </div>
    );
  }
  const d = await db();
  const today = dayKey(new Date(), user.tz);
  const [progress, checkins] = await Promise.all([
    d.collection("lessonProgress").find({ userId: user._id }).project({ lessonSlug: 1 }).toArray(),
    d.collection("checkins").find({ userId: user._id }).project({ day: 1, used: 1, less: 1, level: 1 }).toArray(),
  ]);
  const done = new Set(progress.map((p) => p.lessonSlug as string));
  const next = LESSONS.find((l) => !done.has(l.slug)) ?? null;
  const logs: Record<string, boolean> = {};
  const amounts: Record<string, boolean> = {};
  for (const c of checkins) if (c.used === true && typeof c.less === "boolean") amounts[c.day] = c.less;
  for (const c of checkins) if (typeof c.used === "boolean") logs[c.day as string] = c.used;

  const cravings: Record<string, number> = {};
  for (const c of checkins) if (typeof c.level === "number") cravings[c.day as string] = c.level;
  const q = quittingInfo(user.quitting);
  const quitDay = user.quitDate ? dayKey(user.quitDate, user.tz) : null;
  const { days, until, saved } = quitProgress(quitDay, today, logs, user.weeklySpendCents);

  return (
    <div className="today-view">
      <DayScene today={today} />
      <div className="today-grid">
        <div className="today-column">
          <div className="today-panel">
            <StatTiles
              days={days} until={until} freeLabel={q.free}
              savedCents={saved} weeklyCents={user.weeklySpendCents ?? 0}
            />
            <DailyLog less={amounts[today]} used={logs[today] ?? null} item={q.item} />
          </div>
          <HabitCalendar amounts={amounts} logs={logs} cravings={cravings} today={today} />
        </div>
        <div className="today-column">
          <div className="today-panel">
            <CravingCheck saved={cravings[today] ?? null} />
          </div>
          <NextSteps lesson={next} />
        </div>
      </div>
    </div>
  );
}
