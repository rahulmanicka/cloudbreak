"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, LockKeyhole, Shuffle } from "lucide-react";
import { useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui";
import { OUTFITS, ROOMS, canWear, type Collection, type Look } from "@/content/cove";
import { postcard } from "@/content/breaks";
import { haptic } from "@/lib/native";
import { saveLook } from "./actions";

export function Cottage({ look, earned, signedIn, apply }: {
  look: Look; earned: Collection; signedIn: boolean; apply: (look: Look) => void;
}) {
  const requested = useSearchParams().get("try");
  const [draft, setDraft] = useState<Look>(() => ({
    ...look, outfit: OUTFITS.find(o => o.id === requested)?.id ?? look.outfit,
  }));
  const [pending, run] = useTransition();
  const [notice, setNotice] = useState("");
  const outfit = OUTFITS.find(o => o.id === draft.outfit)!;
  const room = ROOMS.find(r => r.id === draft.room)!;
  const activity = !earned.activities.includes(outfit.activity) && postcard(outfit.activity);
  const needed = room.lessons - earned.lessons;
  const same = draft.outfit === look.outfit && draft.room === look.room;
  const allowed = canWear(draft, earned);

  function preview(next: Look) {
    haptic("tap");
    setNotice("");
    setDraft(next);
  }

  function surprise() {
    const combos = OUTFITS.flatMap(o => ROOMS.map(r => ({ outfit: o.id, room: r.id })))
      .filter(x => canWear(x, earned) && (x.outfit !== draft.outfit || x.room !== draft.room));
    preview(combos[Math.floor(Math.random() * combos.length)]);
  }

  function save() {
    if (pending || !allowed) return;
    run(async () => {
      try {
        if (signedIn && !await saveLook(draft)) {
          setNotice("Check which items you’ve unlocked and try again.");
          return;
        }
        apply(draft);
        haptic("success");
        setNotice(signedIn ? "Saved. You’ll see this look around the Cove." : "Applied for this visit.");
      } catch {
        setNotice("Couldn’t save your look. Try again.");
      }
    });
  }

  return <main className="cottage cove-subpage">
    <div className="cottage-preview">
      <Image alt="" src={`/room-${draft.room}.webp`} fill priority unoptimized className="object-cover" />
      <Image key={draft.outfit} className="cb-grow" src={`/breaky/${draft.outfit}.webp`} width={220} height={220}
        unoptimized alt={`Breaky in ${outfit.name}, ${room.name}`} />
      <button aria-label="Shuffle unlocked looks" className="circle-tool" onClick={surprise} disabled={pending}><Shuffle size={19} /></button>
    </div>
    <div className="cottage-options">
      <fieldset disabled={pending}>
        <legend>Outfit <span>{outfit.name}</span></legend>
        <div className="outfit-options">
          {OUTFITS.map(o => <button key={o.id} aria-pressed={o.id === draft.outfit} aria-label={o.name} onClick={() => preview({ ...draft, outfit: o.id })}>
            <Image alt="" src={`/breaky/${o.id}.webp`} width={80} height={80} unoptimized />
            {o.activity && !earned.activities.includes(o.activity) && <LockKeyhole aria-label="Locked" />}
          </button>)}
        </div>
      </fieldset>
      <fieldset disabled={pending}>
        <legend>Room <span>{room.name}</span></legend>
        <div className="room-options">
          {ROOMS.map(r => <button key={r.id} aria-pressed={r.id === draft.room} aria-label={r.name} onClick={() => preview({ ...draft, room: r.id })}>
            <Image src={`/room-${r.id}.webp`} alt="" width={150} height={100} unoptimized loading="eager" className="object-cover" />
            {r.lessons > earned.lessons && <LockKeyhole aria-label="Locked" />}
          </button>)}
        </div>
      </fieldset>
      <div aria-live="polite" className="space-y-2">
        {!allowed ? <>
          <p className="text-sm font-bold text-ink-soft">{!signedIn && "Log in to collect items. "}
            {activity && `Try “${activity.name}” to unlock ${outfit.name}. `}
            {needed > 0 && `Finish ${needed} more ${needed === 1 ? "lesson" : "lessons"} for the ${room.name.toLowerCase()}.`}</p>
          <ButtonLink href={!signedIn ? "/login" : activity ? `/play?from=cove&pick=${activity.id}` : "/learn?from=cove"}>
            {!signedIn ? "Log in" : activity ? "Try activity" : "Explore lessons"}
          </ButtonLink>
        </> : <>
          {same ? <p className="flex min-h-12 items-center justify-center gap-2 rounded-control bg-grass-soft font-black text-grass-dark">
            <Check size={18} /> {signedIn ? "Saved look" : "Current look"}
          </p> : <Button onClick={save} disabled={pending}>{pending ? "Saving…" : signedIn ? "Save look" : "Wear for this visit"}</Button>}
          <p className="text-sm text-ink-soft">{notice || (signedIn ? "Try an activity for a new outfit. Finish lessons for new rooms." : "Log in to keep your look and unlock more styles.")}</p>
        </>}
      </div>
      {!same && <button className="min-h-11 font-black text-sky-dark" onClick={() => preview(look)} disabled={pending}>Undo changes</button>}
      {signedIn ? <Link href="/me" className="block py-3 text-sm font-black text-sky-dark">My postcards and profile</Link> :
        allowed && <Link href="/login" className="block py-3 font-black text-sky-dark">Log in</Link>}
    </div>
  </main>;
}
