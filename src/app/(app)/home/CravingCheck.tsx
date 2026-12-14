"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { ArrowRight } from "lucide-react";
import { Breaky } from "@/components/BreakyAvatar";
import { haptic } from "@/lib/native";
import { checkIn } from "./actions";
import { choices } from "./cravings";

export function CravingCheck({ saved, fromCove }: { saved?: number | null; fromCove?: boolean }) {
  const guest = saved === undefined;
  const [local, setLocal] = useState<number | null>(null);
  const [level, setLevel] = useOptimistic(guest ? local : saved);
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const choice = level ? choices[level - 1] : null;

  function select(value: number) {
    if (pending) return;
    haptic("tap");
    if (guest) {
      setLocal(value);
      return;
    }
    setError(false);
    start(async () => {
      setLevel(value);
      try {
        await checkIn(value);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <section className="craving-check" aria-labelledby="craving">
      <h2 id="craving" className="text-xl font-black">How strong is your craving?</h2>
      <div className="my-3 grid grid-cols-5 gap-1">
        {choices.map(({ label, pose }, i) => (
          <button
            key={label}
            type="button"
            disabled={pending}
            aria-pressed={level === i + 1}
            onClick={() => select(i + 1)}
            className="flex flex-col items-center rounded-control border-2 border-transparent py-2 text-sm font-extrabold hover:bg-cloud motion-safe:active:scale-95 aria-pressed:border-sky-dark aria-pressed:bg-sky-soft max-[360px]:text-xs"
          >
            <Breaky size={84} pose={pose} className="mb-1 max-w-full !h-auto" />
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="flex min-h-11 items-center justify-center rounded-control bg-cloud px-2 text-center text-sm font-bold text-ink-soft">
        {error ? "Couldn’t save. Tap a face to retry." : pending ? "Saving…" : choice ? (
          <Link href={fromCove && choice.href.startsWith("/learn/") ? choice.href + "?from=cove" : choice.href} className="flex min-h-11 items-center gap-2 font-extrabold text-sky-dark">
            {choice.title} <ArrowRight size={18} />
          </Link>
        ) : guest ? "Private check-in. Tap for a suggestion." : "Tap a face to save it in today’s log."}
      </div>
    </section>
  );
}
