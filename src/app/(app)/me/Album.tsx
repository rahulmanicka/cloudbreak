"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, LockKeyhole, Pin } from "lucide-react";
import { useState, useTransition } from "react";
import { BREAKS, cover, postcard } from "@/content/breaks";
import { haptic } from "@/lib/native";
import { pinPostcard } from "../play/actions";
import { ShareBreaky } from "./ShareBreaky";

const scenes = [{ id: "surf", place: "The Cove" }, ...BREAKS];

export function Album({ current, collected }: { current: string; collected: string[] }) {
  const [preview, setPreview] = useState(current);
  const [pending, run] = useTransition();
  const [error, setError] = useState(false);
  const selected = postcard(preview);
  const earned = (id: string) => id === "surf" || collected.includes(id);

  function pin() {
    setError(false);
    run(async () => {
      try {
        await pinPostcard(preview);
        haptic("success");
      } catch {
        setError(true);
      }
    });
  }

  return <>
    <Image src={cover(preview)} alt={selected?.place ?? "The Cove"} width={762} height={506} priority
      className="aspect-[3/2] w-full object-cover" />
    <div className="px-4 pt-4 text-left">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-xl font-black">Breaky’s postcards</h2>
        <span className="text-sm font-extrabold text-sky-dark">{collected.length + 1} of {scenes.length}</span>
      </div>
      <div className="my-3 grid grid-cols-5 gap-2">
        {scenes.map(scene => <button key={scene.id} disabled={pending} aria-pressed={preview === scene.id}
          aria-label={scene.place + (earned(scene.id) ? "" : ", preview")} onClick={() => { setPreview(scene.id); haptic("tap"); }}
          className="relative min-h-12 rounded-control aria-pressed:ring-2 aria-pressed:ring-sky-dark aria-pressed:ring-offset-2">
          <Image src={cover(scene.id)} alt="" width={96} height={96} className="aspect-square h-full w-full rounded-control object-cover" />
          {!earned(scene.id) && <span className="absolute -bottom-1 -right-1 rounded-full bg-white p-1"><LockKeyhole size={13} /></span>}
        </button>)}
      </div>
      <div className="flex min-h-14 items-center justify-between gap-2">
        <span className="font-black">{selected?.place ?? "The Cove"}</span>
        {preview === current ? <span className="flex items-center gap-1 text-sm font-bold text-grass-dark"><Check size={17} /> Pinned</span> :
          earned(preview) ? <button className="flex min-h-11 items-center gap-1 font-extrabold text-sky-dark" onClick={pin} disabled={pending}>
            <Pin size={16} /> {pending ? "Pinning…" : "Pin postcard"}</button> :
          <Link className="flex min-h-11 items-center text-right text-sm font-black text-sky-dark" href={`/play?pick=${preview}`}>{selected?.name} →</Link>}
      </div>
      {error && <p role="alert">Couldn’t pin this postcard. Try again.</p>}
      <p className="text-sm text-ink-soft">{earned(preview) ? "Try a new activity to collect a scene. Every postcard is yours to keep." : "Try this activity to add the postcard to your collection."}</p>
      {current === preview && <div className="text-center [&>button]:bg-sky-soft">
        <ShareBreaky />
        <p className="mt-1 text-xs text-ink-soft">Your link shows the currently pinned illustration and its title.</p>
      </div>}
    </div>
  </>;
}
