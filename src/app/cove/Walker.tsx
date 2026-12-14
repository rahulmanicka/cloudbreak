"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Look } from "@/content/cove";
import { planWalk, pointAt, type Cursor, type Stop } from "./trails";

// The six costumes have different silhouettes. Keep the cloud and accessories
// intact while the two feet underneath take over from the resting pose.
const edges: Record<Look["outfit"], string> = {
  wave: "23% 79%, 32% 78%, 41% 82%, 50% 84%, 63% 80%, 67% 73%, 82% 80%",
  cheer: "26% 78%, 33% 78%, 42% 83%, 53% 84%, 63% 81%, 72% 78%",
  cap: "30% 77%, 40% 82%, 51% 83%, 62% 80%, 73% 75%",
  dj: "20% 75%, 29% 74%, 39% 79%, 51% 83%, 64% 79%, 80% 76%",
  painter: "25% 75%, 36% 83%, 48% 86%, 57% 84%, 62% 82%, 69% 86%, 77% 79%",
  stars: "24% 74%, 27% 87%, 36% 87%, 44% 84%, 54% 82%, 65% 79%, 73% 77%",
};

function locate(cursor: Cursor) {
  const [x, y] = pointAt(cursor);
  return `translate(calc(${x}cqw - 50%),calc(${y}cqh - 91%))`;
}

export function Walker({ outfit, start, target, arrive, suggest }: {
  outfit: Look["outfit"];
  start: Cursor;
  target: Stop | null;
  arrive: (stop: Stop, cursor: Cursor) => void;
  suggest?: (button: HTMLButtonElement) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const cursor = useRef(start);

  useEffect(() => {
    const el = button.current;
    const town = el?.parentElement;
    if (!target || !town || !el) return;

    // Start at the current fraction of the trail, even after a second tap.
    const trip = planWalk(cursor.current, target, town.clientWidth, town.clientHeight);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const steps = Math.max(2, Math.round(trip.distance / (el.offsetWidth * 0.44)));
    const duration = Math.min(1750, 260 + 3.9 * trip.distance);
    const began = performance.now();
    let frame: number;
    let facing = 1;
    function tick(time: number) {
      if (!el || !target) return;
      const t = reduced.matches || !trip.distance ? 1 : Math.min(1, Math.max(0, (time - began) / duration));
      // Short acceleration and braking phases keep the middle of a walk steady.
      const p = t < .1 ? 5 * t * t / .9 : t > .9 ? 1 - 5 * (1 - t) ** 2 / .9 : (t - .05) / .9;
      const { cursor: here, dx } = trip.sample(p);
      el.style.transform = locate(here);
      cursor.current = here;
      if (t === 1) {
        arrive(target, trip.destination);
        return;
      }
      if (Math.abs(dx) > 1) facing = Math.sign(dx);
      const phase = p * steps * Math.PI;
      const swing = Math.sin(phase);
      const lift = Math.cos(phase);
      el.style.setProperty("--stride", String(swing));
      el.style.setProperty("--lift", String(lift));
      el.style.setProperty("--rise", String(lift * lift));
      el.style.setProperty("--facing", String(facing));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, arrive]);

  return <button className="islander" aria-label="Ask Breaky for a break idea" ref={button}
    data-walking={!!target} disabled={!!target || !suggest} inert={!suggest} style={{ transform: locate(start) }}
    onClick={e => suggest?.(e.currentTarget)}>
    <span className="walking-feet" aria-hidden><i /><i /></span>
    <Image src={`/breaky/${outfit}.webp`} width={160} height={160} unoptimized priority alt=""
      style={{ "--costume": `polygon(0 0, 0 75%, ${edges[outfit]}, 100% 71%, 100% 0)` } as React.CSSProperties} />
  </button>;
}
