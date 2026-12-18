"use client";

import { ArrowLeft, ArrowRight, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { postcard } from "@/content/breaks";
import { townDetails, type Collection, type Look } from "@/content/cove";
import { haptic } from "@/lib/native";
import { Walker } from "./Walker";
import type { Stop, Cursor } from "./trails";
import { places } from "./tour";

type Place = (typeof places)[number];
type LinkOption = { label: string; href: string };
export type View = "map" | "room" | "garden" | "today" | "log";
export type Visit = (view: View | "breath") => void;

export function Island({ position, remember, look, suggested, lesson, visit, signedIn, earned, checkins, step, setStep, finish }: {
  step: number | null; setStep: (step: number) => void; finish: (garden?: boolean) => void;
  position: Cursor; remember: (at: Cursor) => void;
  look: Look; suggested: string; lesson: { slug: string; title: string } | null;
  visit: Visit; signedIn: boolean; earned: Collection; checkins: number;
}) {
  const [selected, select] = useState<Place | null>(null);
  const guide = step === null ? null : places[step];
  const [trip, walk] = useState<{ stop: Stop; preview: boolean } | null>(() =>
    guide && { stop: guide.key, preview: true });
  const target = trip?.stop ?? null;
  const [tips, setTips] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const dismiss = useRef<HTMLButtonElement>(null);
  const idea = postcard(suggested)!;
  const finds = townDetails(earned, checkins).filter(item => item.found);
  const options: Record<string, [LinkOption, LinkOption]> = {
    light: [
      { label: lesson ? "Open lesson" : "Review lessons", href: lesson ? `/learn/${lesson.slug}?from=cove` : "/learn?from=cove" },
      { label: "All lessons", href: "/learn?from=cove" },
    ],
    pier: [
      { label: signedIn ? "Read community posts" : "Log in for community", href: signedIn ? "/c?from=cove" : "/login" },
      { label: "Take a music break", href: "/play?pick=pier&from=cove" },
    ],
    court: [
      { label: "Play Pier Hoops", href: "/play?game=hoops&from=cove" },
      { label: "All games and activities", href: "/play?from=cove" },
    ],
    beach: [
      { label: "Breathe for a minute", href: "breath" },
      { label: "Open the SOS toolkit", href: "/sos" },
    ],
    tip: [
      { label: idea.name, href: `/play?pick=${idea.id}&from=cove` },
      { label: "Choose another activity", href: "/play?from=cove" },
    ],
  };
  const descriptions: Record<string, string> = {
    light: lesson ? lesson.title : "You’ve finished every lesson. Revisit any chapter.",
    pier: "Read other people’s posts, share a win or ask for support.",
    court: "Five shots here, then five away from your phone.",
    beach: "Follow the waves for six slow breaths. Sound is optional.",
    tip: `Got ${idea.time}? Here’s something to try away from your screen.`,
  };
  const key = tips ? "tip" : selected?.key;
  const actions = key && options[key];

  const arrive = useCallback((stop: Stop, cursor: Cursor) => {
    remember(cursor);
    walk(null);
    if (trip?.preview) return;
    if (stop === "room" || stop === "garden") return visit(stop);
    select(places.find(p => p.key === stop)!);
    haptic("tap");
  }, [remember, visit, trip]);

  function preview(index: number) {
    haptic("tap");
    setStep(index);
    walk({ stop: places[index].key, preview: true });
  }

  function suggest(button: HTMLButtonElement) {
    trigger.current = button;
    haptic("tap");
    setTips(true);
  }

  function close() {
    select(null);
    setTips(false);
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!key) return;
    dismiss.current?.focus({ preventScroll: true });
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [key]);

  return <main className="island" data-touring={!!guide}>
    <div className="town" inert={!!key}>
      <Image src="/cove-map.webp" priority unoptimized alt="" fill />
      {guide && <div className="tour-light" style={{
        background: `radial-gradient(ellipse 31% 21% at ${guide.x}% ${guide.y - 8}%, transparent 58%, rgb(20 27 52 / .46))`,
      }} />}
      {places.map((place, index) =>
        <button className="landmark" key={place.key} data-place={place.key}
          aria-current={guide?.key === place.key ? "step" : undefined}
          aria-label={guide ? (guide === place ? "Open " : "Show ") + place.name : undefined}
          data-here={position.index > 0 && position.stop === place.key && !target}
          data-target={target === place.key}
          style={{ left: place.x + "%", top: place.y + "%" }}
          onClick={e => {
            if (guide && guide !== place) return preview(index);
            if (guide) finish();
            else haptic("tap");
            trigger.current = e.currentTarget;
            walk({ stop: place.key, preview: false });
          }}>
          <span><place.icon aria-hidden strokeWidth={2.4} />{place.name}</span>
        </button>)}
      {finds.map(item => <Image key={item.id} alt={item.name} className={`town-object ${item.id}`}
        src={`/cove-${item.id}.webp`} unoptimized width={100} height={100} />)}
      <Walker start={position} target={target} arrive={arrive} suggest={guide ? undefined : suggest} outfit={look.outfit} />
      {!guide && <button className="town-tip" disabled={!!target} onClick={e => suggest(e.currentTarget)}>
        <span>Breaky’s pick</span>{idea.name} <ChevronRight size={16} />
      </button>}
    </div>
    {guide && step !== null && <section className="tour-guide" aria-label="Cove tour">
      <div aria-live="polite" aria-atomic="true">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-xl font-black">
            <guide.icon aria-hidden size={21} className="text-sky-dark" />{guide.name}
          </h2>
          <span className="shrink-0 text-sm font-extrabold tabular-nums text-sky-dark">{step + 1} of {places.length}</span>
        </div>
        <p className="mt-1 font-semibold text-ink-soft">{guide.detail}</p>
      </div>
      <div className="flex items-center gap-3">
        {step > 0 && <button className="circle-tool shrink-0" aria-label="Previous stop" onClick={() => preview(step - 1)}>
          <ArrowLeft size={20} />
        </button>}
        <button className="wave-action btn-3d" onClick={() => step < places.length - 1 ? preview(step + 1) : finish(true)}>
          {places[step + 1] ? "Next stop · " + places[step + 1].name : "See my tree"} <ArrowRight size={18} />
        </button>
      </div>
    </section>}
    {actions && <div className="place-overlay" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <section className="place-sheet cb-sheet" aria-labelledby="place-name">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-2xl font-black" id="place-name">{selected?.name ?? "Breaky’s pick"}</h2>
          <button ref={dismiss} aria-label="Close place" className="circle-tool" onClick={close}><X size={19} /></button>
        </div>
        <p className="mb-4 text-ink-soft">{descriptions[key]}</p>
        {actions[0].href === "breath" ?
          <button onClick={() => { close(); visit("breath"); }} className="wave-action btn-3d">{actions[0].label} <ArrowRight size={18} /></button> :
          <Link href={actions[0].href} className="wave-action btn-3d">{actions[0].label} <ArrowRight size={18} /></Link>}
        {actions[0].href !== actions[1].href &&
          <Link className="mt-1 flex min-h-11 items-center justify-center text-sm font-black text-sky-dark" href={actions[1].href}>{actions[1].label}</Link>}
      </section>
    </div>}
  </main>;
}
