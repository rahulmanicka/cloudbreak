import Link from "next/link";
import { useState } from "react";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { BREAKS } from "@/content/breaks";
import { growth, OUTFITS, ROOMS, townDetails, type Collection, type Look } from "@/content/cove";
import { LESSONS } from "@/content/lessons";
import { ButtonLink } from "@/components/ui";
import type { Visit } from "./Island";

export function Garden({ earned, signedIn, checkins, visit, look }: {
  earned: Collection; signedIn: boolean; checkins: number; visit: Visit; look: Look;
}) {
  const { stage, remaining, activities } = growth(earned, checkins);
  const [preview, setPreview] = useState<number | null>(null);
  const tree = preview ?? stage;
  const names = ["Sprout", "Sapling", "First buds", "Full bloom"];
  const wardrobe = OUTFITS.filter(o => !o.activity || earned.activities.includes(o.activity));
  const rooms = ROOMS.filter(r => earned.lessons >= r.lessons);
  const details = townDetails(earned, checkins);
  return <main className="garden cove-subpage">
    <section className="garden-growth">
      <div className="relative">
        <Image src={`/garden-${tree}.webp`} className="w-full" unoptimized priority alt={names[tree - 1]} width={762} height={506} />
        <Image src={`/breaky/${look.outfit}.webp`} unoptimized className="absolute bottom-[10%] right-[10%] w-1/3 drop-shadow-lg" alt="" width={170} height={170} />
      </div>
      <h2 className="mt-4 text-2xl font-black" aria-live="polite">{tree !== stage ? names[tree - 1] + " · Preview" : stage === 4 ? "Your tree is in bloom" : stage === 1 ? "Grow a coastal garden" : "Your tree is growing"}</h2>
      <div className="mx-auto flex max-w-56 gap-1.5">
        {names.map((name, i) => <button key={name} aria-label={name} aria-pressed={tree === i + 1}
          onClick={() => setPreview(i + 1 === stage ? null : i + 1)} className="flex min-h-11 flex-1 items-center">
          <span className={`h-2 w-full rounded-full ${tree === i + 1 ? "bg-ink" : stage > i ? "bg-grass" : "bg-white"}`} />
        </button>)}
      </div>
      {tree !== stage ? <button className="min-h-11 font-black text-sky-dark" onClick={() => setPreview(null)}>Return to my tree</button> :
        <p className="px-3 text-sm font-bold">{!signedIn ? "Log in to grow your tree and keep new outfits." : remaining ? `${remaining} more ${remaining === 1 ? "step" : "steps"} until the next stage.` : "Your tree stays in bloom, even when you take time off."}</p>}
    </section>
    <div className="space-y-4 p-5">
      {!signedIn && <ButtonLink href="/login">Log in</ButtonLink>}
      <h2 className="text-xl font-black">Around the Cove</h2>
      <ul className="grid grid-cols-2 gap-3">
        {details.map(item => <li key={item.id} className="flex flex-col items-center text-center">
          <Image src={`/cove-${item.id}.webp`} alt="" width={62} height={62} unoptimized className={item.found ? "" : "grayscale"} />
          <strong className="text-sm font-black">{item.name}</strong>
          <span className={`text-xs font-bold ${item.found ? "text-grass-dark" : "text-ink-soft"}`}>{item.found ? "On your map" : item.hint}</span>
        </li>)}
      </ul>
      <h2 className="text-xl font-black">What helps it grow?</h2>
      <p className="text-ink-soft">Each day you check in, each lesson you finish for the first time and each new activity adds a step. Either check-in answer counts.</p>
      <div className="cove-links">
        <button onClick={() => visit("log")}>
          <Image src="/icons/calendar.webp" width={48} height={48} alt="" />
          <span>{signedIn && <small>{checkins} {checkins === 1 ? "day" : "days"} checked in</small>}My log</span><ChevronRight size={18} />
        </button>
        <Link href="/learn?from=cove">
          <Image src="/room-studio.webp" width={48} height={48} className="size-12 rounded-control object-cover" alt="" />
          <span>{signedIn && <small>{earned.lessons} of {LESSONS.length} lessons</small>}Visit the lighthouse</span><ChevronRight size={18} />
        </Link>
        <Link href="/play?from=cove">
          <Image src="/breaky/court.webp" width={48} height={48} className="size-12 rounded-control object-cover" alt="" />
          <span>{signedIn && <small>{activities} of {BREAKS.length} activities</small>}Try a new break</span><ChevronRight size={18} />
        </Link>
        <button onClick={() => visit("room")}>
          <Image src={`/breaky/${look.outfit}.webp`} width={48} height={48} alt="" />
          <span><small>{wardrobe.length} looks · {rooms.length} rooms</small>Visit the cottage</span><ChevronRight size={18} />
        </button>
      </div>
    </div>
  </main>;
}
