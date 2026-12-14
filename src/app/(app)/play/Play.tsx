"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Gamepad2, Images } from "lucide-react";
import { BREAKS, cover, postcard } from "@/content/breaks";
import { outfitFor } from "@/content/cove";
import { Button, ButtonLink } from "@/components/ui";
import { haptic } from "@/lib/native";
import { finishBreak } from "./actions";
import { Photo } from "./Photo";
import { Hoops } from "./Hoops";
import { StormGame } from "../sos/StormGame";

type Screen = "menu" | "task" | "hoops" | "storm" | "finish";

export function Play({ collected, signedIn, fromCove, start, direct, hoops }: {
  collected: string[]; signedIn: boolean; fromCove: boolean; start: string; direct: boolean; hoops: boolean;
}) {
  const [view, setView] = useState<Screen>(hoops ? "hoops" : direct ? "task" : "menu");
  const [id, setId] = useState(start);
  const [earned, setEarned] = useState(collected);
  const [failed, setFailed] = useState(false);
  const [pending, run] = useTransition();
  const top = useRef<HTMLHeadingElement>(null);
  const card = postcard(id)!;
  const home = fromCove ? "/cove" : "/home";
  const featured = BREAKS.find(b => b.id === start && !earned.includes(b.id)) ?? BREAKS.find(b => !earned.includes(b.id)) ?? card;

  function show(screen: Screen, next = id) {
    setId(next);
    setView(screen);
    setFailed(false);
    haptic(screen === "finish" ? "success" : "tap");
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start" });
    });
  }

  function finish() {
    run(async () => {
      try {
        if (signedIn) await finishBreak(id);
        setEarned(old => [...new Set([...old, id])]);
        show("finish");
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 pb-5">
      <h1 ref={top} tabIndex={-1} className="sr-only scroll-mt-24">Breaks with Breaky</h1>
      {view === "menu" ?
        <Link className="flex min-h-11 items-center gap-2 font-bold text-sky-dark" href={home}><ArrowLeft size={18} /> {fromCove ? "The Cove" : "Today"}</Link> :
        view !== "hoops" && <button className="flex min-h-11 items-center gap-2 font-bold text-sky-dark" disabled={pending} onClick={() => show("menu")}><ArrowLeft size={18} /> All breaks</button>}
      {view === "menu" && <>
        <h2 className="text-3xl font-black">Take a break</h2>
        <button className="card group block w-full overflow-hidden text-left" onClick={() => show("task", featured.id)}>
          <Image src={cover(featured.id)} alt="" width={762} height={506} className="w-full" priority />
          <span className="flex items-center justify-between gap-2 bg-sky-soft p-4">
            <span><span className="text-sm font-extrabold text-sky-dark">Off screen · {featured.time}</span>
              <strong className="mt-1 block text-xl font-black group-hover:underline">{featured.name}</strong></span>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white"><ArrowRight size={20} /></span>
          </span>
        </button>
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-xl font-black"><Gamepad2 size={22} /> Quick games</h2>
          <div className="flex gap-3">
            {[["hoops", "Pier hoops", "/breaky/court.webp"], ["storm", "Clear the storm", "/breaky/calm.webp"]].map(([game, name, src]) =>
              <button key={game} className="flex min-h-16 flex-1 items-center gap-2 rounded-control bg-white p-2 text-left text-sm font-black shadow-paper"
                onClick={() => show(game === "hoops" ? "hoops" : "storm")}>
                <Image alt="" src={src} width={48} height={48} className="size-11 rounded-full object-cover" />{name}
              </button>)}
          </div>
        </section>
        <section>
          <h2 className="mb-1 text-xl font-black">More off-screen ideas</h2>
          {BREAKS.filter(b => b !== featured).map(b => (
            <button key={b.id} className="flex w-full items-center gap-3 border-b border-line py-3 text-left" onClick={() => show("task", b.id)}>
              <Image alt="" src={cover(b.id)} width={84} height={56} className="rounded-control" />
              <span className="flex-1 font-black">{b.name}<small className="block font-bold text-ink-soft">{b.time}</small></span>
              {earned.includes(b.id) && <Check aria-label="Collected" className="text-grass-dark" size={18} />}<ChevronRight size={18} />
            </button>
          ))}
        </section>
        {signedIn ? <ButtonLink href="/me" tone="ghost"><Images size={18} /> My postcards · {earned.length} / {BREAKS.length}</ButtonLink> :
          <Link className="block py-3 text-center font-bold text-sky-dark" href="/login">Log in to keep your postcards</Link>}
      </>}
      {view === "hoops" && <Hoops back={() => show("menu")} goPlay={() => show("task", "court")} />}
      {view === "storm" && <><StormGame /><Button tone="sun" onClick={() => show("task", "beach")}>Try a color hunt off screen</Button></>}
      {(view === "task" || view === "finish") && <section className="card overflow-hidden">
        <Image src={cover(id)} alt={card.place} width={762} height={506} priority className="w-full" />
        <div className="space-y-3 p-5">
          {view === "task" ? <>
            <p className="text-sm font-extrabold text-sky-dark">{card.place} · {card.time}</p>
            <h2 className="text-2xl font-black">{card.name}</h2>
            <p>{card.task}</p>
            <p className="text-sm font-bold text-ink-soft">Put your phone down. Come back when you’re ready.</p>
            <Button disabled={pending} onClick={finish}>{pending ? "Saving…" : "I tried it"}<Check size={19} /></Button>
            {failed && <p role="alert">Couldn’t save this break. Try again.</p>}
            {!signedIn && <p className="text-sm text-ink-soft">Guest postcards last until you leave the breaks screen.</p>}
          </> : <>
            <p className="flex items-center gap-2 font-bold text-grass-dark"><Check size={18} />{signedIn ? "Postcard in your collection" : "Guest postcard"}</p>
            <h2 className="text-2xl font-black">{card.place}</h2>
            <p>{card.reason}</p>
            <Link className="flex min-h-11 items-center gap-2 font-black text-sky-dark" href={`/learn/${card.lesson}${fromCove ? "?from=cove" : ""}`}>Explore the lesson <ArrowRight size={18} /></Link>
            {signedIn && <ButtonLink href={`/cove?view=room&try=${outfitFor(id)?.id}`} tone="sun">
              <Image src={`/breaky/${outfitFor(id)?.id}.webp`} alt="" width={40} height={40} />
              Try on {outfitFor(id)?.name} <ArrowRight size={18} />
            </ButtonLink>}
            {signedIn && <ButtonLink href="/me"><Images size={18} /> See my collection</ButtonLink>}
            <Photo />
            <Button tone="ghost" onClick={() => show("menu")}>Choose another break</Button>
          </>}
        </div>
      </section>}
    </div>
  );
}
