"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type ComponentProps } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, Compass, LifeBuoy, Shirt, Sun, UserRound, Waves } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { canWear, type Collection, type Look } from "@/content/cove";
import { Island, type View } from "./Island";
import { origin } from "./trails";
import { places } from "./tour";
import { dismissCoveTour } from "./actions";
import { Cottage } from "./Cottage";
import { Garden } from "./Garden";
import { LessonArt } from "@/components/LessonArt";
import { claimNativeTabs, haptic, NATIVE_TABS, setNativeTabs } from "@/lib/native";
import { CravingCheck } from "../(app)/home/CravingCheck";
import { DailyLog } from "../(app)/home/DailyLog";
import { HabitCalendar } from "../(app)/home/HabitCalendar";
import { StatTiles } from "../(app)/home/StatTiles";
import { Breath } from "./Breath";
import { FloatingBreaky } from "@/components/FloatingBreaky";
import "./world.css";

type Journal = {
  today: string;
  item: string;
  cravings: Record<string, number>;
  amounts: Record<string, boolean>;
  logs: Record<string, boolean>;
  plan: ComponentProps<typeof StatTiles>;
};

const titles = { map: "The Cove", room: "Customize Breaky", garden: "My tree", today: "Today", log: "My log" };

export function Cove({ journal, lesson, saved, earned, checkins, suggested, firstVisit }: {
  firstVisit: boolean;
  saved: Look;
  earned: Collection;
  checkins: number;
  suggested: string;
  journal: Journal | null;
  lesson: { title: string; slug: string; art: number } | null;
}) {
  const params = useSearchParams();
  const view = params.get("view");
  const tab: View = view === "room" || view === "today" || view === "log" || view === "garden" ? view : "map";
  const [guest, setGuest] = useState<Look | null>(null);
  const [position, remember] = useState(origin);
  const [step, setStep] = useState<number | null>(() => journal && (firstVisit || params.get("tour") === "1") ? 0 : null);
  const touring = tab === "map" && step !== null;
  const [saveError, setSaveError] = useState(false);
  const look = journal ? saved : guest ?? saved;
  useEffect(() => {
    if (journal) return;
    try {
      const value = JSON.parse(sessionStorage.getItem("cove-guest") ?? "null");
      if (value && canWear(value, { activities: [], lessons: 0 })) setGuest(value);
    } catch { /* The guest can still use the cottage with storage disabled. */ }
  }, [journal]);
  function apply(next: Look) {
    if (params.has("try")) window.history.replaceState(null, "", "/cove?view=room");
    if (!journal) {
      setGuest(next);
      try { sessionStorage.setItem("cove-guest", JSON.stringify(next)); } catch { /* In-memory only. */ }
    }
  }
  const [scrolled, setScrolled] = useState(false);
  // The iPhone app's Breathe tab opens /cove?breathe=1 from other pages.
  const [breathing, setBreathing] = useState(() => params.has("breathe"));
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

  const show = useCallback((view: View | "breath") => {
    haptic("tap");
    if (view !== "breath" && view !== tab) {
      window.history.pushState(null, "", view === "map" ? "/cove" : "/cove?view=" + view);
    }
    setBreathing(view === "breath");
  }, [tab]);

  const endTour = useCallback((openGarden = false) => {
    setStep(null);
    if (params.has("tour")) window.history.replaceState(null, "", "/cove");
    if (openGarden) show("garden");
    else haptic("tap");
    if (firstVisit) dismissCoveTour().catch(() => setSaveError(true));
  }, [firstVisit, params, show]);

  useEffect(() => {
    if (!touring || breathing) return;
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") endTour(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [touring, breathing, endTour]);

  // iPhone app: the native glass tab bar replaces .cove-nav. Breathing gets the whole screen.
  useEffect(() => claimNativeTabs((i) => show(NATIVE_TABS[i].view), () => {
    document.querySelector(".cove main:not([hidden])")?.scrollTo({ top: 0, behavior: "smooth" });
  }), [show]);
  useEffect(() => {
    if (params.has("breathe")) window.history.replaceState(null, "", tab === "map" ? "/cove" : "/cove?view=" + tab);
  }, [params, tab]);
  useEffect(() => {
    setNativeTabs(!breathing, NATIVE_TABS.findIndex((t) => t.view === tab) === -1 ? 0 : NATIVE_TABS.findIndex((t) => t.view === tab));
  }, [breathing, tab]);

  return (
    <div className="cove" data-breathing={breathing}>
      {journal && !touring && <FloatingBreaky />}
      <div hidden={breathing}>
        <header className={tab === "today" ? "cove-top" : "world-bar"} data-scrolled={scrolled}>
          {tab === "today" ? <button onClick={() => show("log")}><CalendarDays size={17} /> {date}</button> :
            <>
              {touring ? <button onClick={() => endTour()}>{step === places.length - 1 ? "Done" : "Skip tour"}</button> :
                tab === "map" ? <Link href={journal ? "/me" : "/login"}><UserRound size={18} /> {journal ? "Profile" : "Log in"}</Link> :
                <button aria-label="Back to map" onClick={() => show("map")}><ArrowLeft size={21} /></button>}
              <h1>{touring ? "Cove tour" : titles[tab]}</h1>
            </>}
          <Link href="/help" aria-label="Get real help"><LifeBuoy size={18} /> Help</Link>
        </header>
        {tab === "map" && !breathing && <Island position={position} remember={remember} look={look}
          step={step} setStep={setStep} finish={endTour}
          signedIn={!!journal} suggested={suggested} lesson={lesson} earned={earned} checkins={checkins} visit={show} />}
        {saveError && <div role="status" className="tour-error">
          Couldn’t save your choice. The tour may appear again.
          <button className="min-h-11 px-2 font-bold" onClick={() => setSaveError(false)}>Dismiss</button>
        </div>}
        {tab === "room" && <Cottage key={journal ? "member" : look.outfit + look.room} look={look} earned={earned} signedIn={!!journal} apply={apply} />}
        {tab === "garden" && <Garden look={look} signedIn={!!journal} earned={earned} checkins={checkins} visit={show} />}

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
                <span>Open full dashboard</span><ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </main>

        <main hidden={tab !== "log"} className="cove-log cove-subpage">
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
          <button aria-current={tab === "map" ? "page" : undefined} onClick={() => show("map")}><Compass />Explore</button>
          <button aria-current={tab === "today" ? "page" : undefined} onClick={() => show("today")}><Sun />Today</button>
          <button className="cove-wave" aria-label="Breathe" onClick={() => show("breath")}><Waves /></button>
          <button aria-current={tab === "log" ? "page" : undefined} onClick={() => show("log")}><CalendarDays />My log</button>
          <button aria-label="Customize Breaky" aria-current={tab === "room" ? "page" : undefined} onClick={() => show("room")}><Shirt />Customize</button>
        </nav>
      </div>
      {breathing && <Breath close={() => show(tab)} />}
    </div>
  );
}
