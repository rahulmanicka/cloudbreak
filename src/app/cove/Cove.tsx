"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { ArrowRight, BookOpen, CalendarDays, ChevronRight, House, LifeBuoy, UserRound, Waves } from "lucide-react";
import { LessonArt } from "@/components/LessonArt";
import { haptic } from "@/lib/native";
import { CravingCheck } from "../(app)/home/CravingCheck";
import { DailyLog } from "../(app)/home/DailyLog";
import { HabitCalendar } from "../(app)/home/HabitCalendar";
import { StatTiles } from "../(app)/home/StatTiles";
import { Breath } from "./Breath";

type Journal = {
  today: string;
  item: string;
  cravings: Record<string, number>;
  amounts: Record<string, boolean>;
  logs: Record<string, boolean>;
  plan: ComponentProps<typeof StatTiles>;
};

export function Cove({ journal, lesson }: {
  journal: Journal | null;
  lesson: { title: string; slug: string; art: number } | null;
}) {
  const [tab, setTab] = useState<"today" | "log">("today");
  const [scrolled, setScrolled] = useState(false);
  const [breathing, setBreathing] = useState(false);
  const [date, setDate] = useState("");
  const today = journal?.today;
  useEffect(() => {
    const update = () => setDate((today ? new Date(today) : new Date()).toLocaleDateString("en-US", {
      weekday: "short", month: "short", day: "numeric", timeZone: today ? "UTC" : undefined,
    }));
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [today]);

  function show(view: typeof tab | "breath") {
    haptic("tap");
    if (view !== "breath") setTab(view);
    setBreathing(view === "breath");
  }

  return (
    <div className="cove" data-breathing={breathing}>
      <div hidden={breathing}>
        <header className="cove-top" data-scrolled={scrolled}>
          <button onClick={() => show("log")}><CalendarDays size={17} /> {date}</button>
          <Link href="/help" aria-label="Get real help"><LifeBuoy size={18} /> Help</Link>
        </header>

        <main hidden={tab !== "today"} onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 20)}>
          <div className="cove-surf" />
          <div className="cove-sheet">
            <h1 className="sr-only">Today in Cloudbreak</h1>
            <CravingCheck fromCove saved={journal ? journal.cravings[journal.today] ?? null : undefined} />
            <button className="wave-action btn-3d" onClick={() => show("breath")}>
              <Waves size={25} strokeWidth={2.5} />
              <span>Ride it out <small>1 min</small></span>
              <ArrowRight size={20} />
            </button>
            <div className="cove-links">
              <Link href="/play?from=cove">
                <Image src="/breaky/court.webp" width={50} height={50} className="size-12 rounded-control object-cover" alt="" />
                <span><small>Take a break</small>Games & off-screen ideas</span><ChevronRight size={18} />
              </Link>
              {journal ? (
                <button onClick={() => show("log")}>
                  <Image src="/icons/calendar.webp" width={50} height={50} alt="" />
                  <span>{journal.logs[journal.today] === undefined ? "Log today" : "See today’s check-in"}</span>
                  <ChevronRight size={18} />
                </button>
              ) : (
                <Link href="/signup">
                  <Image src="/tree/stage-5.webp" width={50} height={50} alt="" />
                  <span>Start my quit plan</span>
                  <ChevronRight size={18} />
                </Link>
              )}
              <Link href={lesson ? `/learn/${lesson.slug}?from=cove` : "/learn?from=cove"}>
                {lesson ? <LessonArt art={lesson.art} className="size-12 rounded-control" /> :
                  <Image src="/breaky/cheer.webp" width={50} height={50} alt="" />}
                <span><small>{lesson ? "Next lesson" : "Lessons"}</small>{lesson?.title ?? "Review lessons"}</span>
                <ChevronRight size={18} />
              </Link>
              <Link href="/sos"><Image src="/icons/lungs.webp" width={50} height={50} alt="" />
                <span>Open the SOS toolkit</span><ChevronRight size={18} />
              </Link>
              <Link href="/home"><Image src="/breaky/wave.webp" width={50} height={50} alt="" />
                <span>Back to Cloudbreak</span><ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </main>

        <main hidden={tab !== "log"} className="cove-log">
          <h1 className="mb-4 text-3xl font-black">My log</h1>
          {journal ? (
            <div className="space-y-4">
              <div className="card p-5">
                <StatTiles {...journal.plan} />
                <DailyLog less={journal.amounts[journal.today]} item={journal.item} used={journal.logs[journal.today] ?? null} />
              </div>
              <HabitCalendar amounts={journal.amounts} logs={journal.logs} cravings={journal.cravings} today={journal.today} />
              <Link className="wave-action btn-3d" href="/me">Profile and settings <ArrowRight size={18} /></Link>
            </div>
          ) : (
            <div className="card p-6 text-center">
              <Image className="mx-auto" src="/tree/stage-5.webp" width={142} height={142} alt="" />
              <h2 className="mt-3 text-2xl font-black">Keep a daily record</h2>
              <p className="my-4 text-ink-soft">Set a quit date to track your days, check-ins and estimated savings.</p>
              <Link href="/signup" className="wave-action btn-3d">Start my quit plan <ArrowRight size={20} /></Link>
              <Link className="mt-3 inline-flex min-h-11 items-center font-extrabold text-sky-dark" href="/login">Log in</Link>
            </div>
          )}
        </main>

        <nav className="cove-nav" aria-label="Cove">
          <button aria-current={tab === "today" ? "page" : undefined} onClick={() => show("today")}><House />Today</button>
          <button aria-current={tab === "log" ? "page" : undefined} onClick={() => show("log")}><CalendarDays />My log</button>
          <button className="cove-wave" aria-label="Breathe" onClick={() => show("breath")}><Waves /></button>
          <Link href="/learn?from=cove"><BookOpen />Learn</Link>
          <Link href={journal ? "/me" : "/login"}><UserRound />{journal ? "Profile" : "Log in"}</Link>
        </nav>
      </div>
      {breathing && <Breath close={() => show(tab)} />}
    </div>
  );
}
