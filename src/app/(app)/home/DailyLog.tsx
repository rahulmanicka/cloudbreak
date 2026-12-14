"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check } from "lucide-react";
import { Breaky, type BreakyPose } from "@/components/BreakyAvatar";
import { haptic } from "@/lib/native";
import { logToday } from "./actions";

const REACTION: Record<"none" | "no" | "yes", { pose: BreakyPose; line: string }> = {
  none: { pose: "think", line: "You can change your answer anytime today." },
  no: { pose: "proud", line: "Saved for today. Every check-in counts." },
  yes: { pose: "hug", line: "Saved for today. One day doesn’t erase your progress." },
};

export function DailyLog({ used, item }: { used: boolean | null; item: string }) {
  const [state, setState] = useOptimistic<boolean | null>(used);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  const r = REACTION[state === null ? "none" : state ? "yes" : "no"];

  function pick(v: boolean) {
    if (pending || state === v) return;
    setError(false);
    start(async () => {
      setState(v);
      try {
        await logToday(v);
        haptic("success");
      } catch {
        setError(true);
      }
    });
  }

  return (
    <section className="mt-4 border-t border-line pt-4">
      <div className="flex items-center gap-3">
        <Breaky size={54} pose={r.pose} className="-my-2 shrink-0" />
        <div className="flex-1">
          <h2 className="text-lg font-black leading-tight">Did you use {item} today?</h2>
          <p role="status" className="mt-1 text-sm text-ink-soft">
            {pending ? "Saving…" : error ? "Couldn’t save. Tap your answer to retry." : r.line}
          </p>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          disabled={pending}
          aria-pressed={state === false}
          onClick={() => pick(false)}
          className={`btn-3d rounded-2xl px-3 py-3 font-bold transition ${state === false ? "bg-grass-dark text-white" : "bg-grass-soft text-grass-dark"}`}
        >
          {state === false && <Check size={18} className="mr-1 inline" />} Not today
        </button>
        <button
          disabled={pending}
          aria-pressed={state === true}
          onClick={() => pick(true)}
          className={`btn-3d rounded-2xl px-3 py-3 font-bold transition ${state === true ? "bg-sun text-ink" : "bg-sun-soft text-ink"}`}
        >
          {state === true && <Check size={18} className="mr-1 inline" />} Yes, I did
        </button>
      </div>
    </section>
  );
}
