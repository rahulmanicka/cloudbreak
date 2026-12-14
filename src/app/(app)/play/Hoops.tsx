"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { ArrowLeft } from "lucide-react";
import { haptic } from "@/lib/native";

const rims = [160, 92, 215, 130, 193];
const duration = 820;
const startY = 221;

export function Hoops({ goPlay, back }: { goPlay: () => void; back: () => void }) {
  const [round, setRound] = useState(0);
  const [points, setPoints] = useState(0);
  const [manual, setManual] = useState(false);
  const [aim, setAim] = useState(80);
  const [shot, setShot] = useState<{ x: number; made: boolean } | null>(null);
  const [feedback, setFeedback] = useState("");
  const ball = useRef<SVGGElement>(null);
  const position = useRef(80);
  const done = round === rims.length;
  const rim = rims[Math.min(round, rims.length - 1)];

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { if (motion.matches) setManual(true); };
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (done) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    let elapsed = 0;
    function tick(time: number) {
      elapsed += Math.min(50, Math.max(0, time - last));
      last = time;
      let x = manual ? aim : 160 + 124 * Math.sin(elapsed / (510 - round * 38) - 1.1);
      let y = startY;
      let scale = 1;
      if (shot) {
        const t = reduced ? 1 : Math.min(1, elapsed / duration);
        x = shot.x;
        // The descending ball reaches the rim at 70% of flight.
        y = startY - 713 * t + 745 * t * t;
        scale = 1 - Math.min(0.55, t * 0.79);
        if (shot.made) x += (rim - x) * Math.min(1, t / 0.7);
        if (t >= 1) {
          haptic(shot.made ? "success" : "tap");
          setPoints(n => n + Number(shot.made));
          setFeedback(shot.made ? "Swish!" : shot.x < rim ? "Just left of the hoop." : "Just right of the hoop.");
          setShot(null);
          setRound(n => n + 1);
          return;
        }
      }
      position.current = x;
      ball.current?.setAttribute("transform", `translate(${x} ${y}) scale(${scale}) rotate(${shot ? elapsed / 2 : x})`);
      if (shot || !manual) frame = requestAnimationFrame(tick);
    }
    tick(last);
    return () => cancelAnimationFrame(frame);
  }, [aim, manual, shot, round, rim, done]);

  function shoot() {
    if (shot || done) return;
    const x = manual ? aim : position.current;
    setFeedback("");
    setShot({ x, made: Math.abs(x - rim) <= 25 });
    haptic("tap");
  }

  return (
    <section className="card mx-auto overflow-hidden" style={{ maxWidth: "clamp(16rem, calc((var(--app-height, 100dvh) - 23rem) * 1.21), 100%)" }}>
      <div className="flex items-center gap-1 py-1.5 pr-3 font-black">
        <button aria-label="All breaks" className="grid size-11 place-items-center text-sky-dark" onClick={back}><ArrowLeft size={20} /></button>
        <h2 className="flex-1 text-xl">Pier hoops</h2>
        <span className="text-sm tabular-nums">{points} {points === 1 ? "basket" : "baskets"}</span>
      </div>
      <button aria-label="Shoot from the court" className="block w-full touch-manipulation" onClick={shoot} disabled={!!shot || done}>
      <svg viewBox="0 0 320 264" className="w-full bg-sky-soft" aria-hidden>
        <image href="/pier-court.webp" width="320" height="264" preserveAspectRatio="xMidYMid slice" />
        <defs>
          <radialGradient id="ball" cx=".3" cy=".25" r=".8">
            <stop stopColor="var(--color-sunlight)" /><stop offset=".56" stopColor="var(--color-sun)" /><stop offset="1" stopColor="var(--color-sun-dark)" />
          </radialGradient>
        </defs>
        <g transform={`translate(${rim} 0)`}>
          <ellipse cx="0" cy="171" rx="21" ry="4" fill="var(--color-ink)" opacity=".36" />
          <path d="M0 170V66" stroke="var(--color-ink)" strokeWidth="7" />
          <rect x="-51" y="25" width="102" height="68" rx="8" fill="white" stroke="var(--color-ink)" strokeWidth="4" />
          <rect x="-23" y="53" width="46" height="30" fill="none" stroke="var(--color-coral)" strokeWidth="3" />
          <path fill="none" stroke="white" strokeWidth="2.5" d="M-29 86L-18 120H18L29 86 M-19 86L4 120M-4 86L17 117M19 86L-4 120M4 86L-17 117 M-23 101H23" />
          <path d="M-25 193H25" stroke="var(--color-ink)" strokeWidth="10" strokeLinecap="round" />
          <path d="M-25 193H25" stroke="var(--color-sunlight)" strokeWidth="6" strokeLinecap="round" />
        </g>
        {!done && <g ref={ball}>
          <circle r="26" fill="url(#ball)" stroke="var(--color-ink)" strokeWidth="2" />
          <path d="M-26 0H26 M0 -26V26 M-18 -18 Q0 0 -18 18 M18 -18 Q0 0 18 18" stroke="var(--color-ink)" strokeWidth="2" fill="none" />
        </g>}
        <path d={`M${rim-32} 86h64`} stroke="var(--color-coral)" strokeWidth="7" strokeLinecap="round" />
      </svg>
      </button>
      <div className="space-y-2 p-3 text-center">
        <p role="status" className="min-h-5 text-sm font-bold">{done ? `Five shots! You made ${points}.` : feedback || (shot ? "In the air…" : "Aim for the yellow mark.")}</p>
        {done ? <>
          <Button onClick={goPlay} tone="sun">Try five shots off screen</Button>
          <Button tone="ghost" onClick={() => { setPoints(0); setRound(0); setFeedback(""); }}>Play again</Button>
        </> : <>
          {manual && <label className="block text-sm font-bold">Aim at {rim} · Ball at {aim}
            <input className="block h-11 w-full accent-sky-dark" type="range" min={30} max={290} value={aim} disabled={!!shot} onChange={e => setAim(Number(e.target.value))} /></label>}
          <div className="flex items-center gap-3">
          <Button className="flex-1 px-2!" disabled={!!shot} onClick={shoot}>Shoot · {round + 1} / 5</Button>
          <label className="flex min-h-11 items-center justify-center gap-2 text-sm font-bold">
            <input className="size-5 accent-sky-dark" type="checkbox" checked={manual} disabled={!!shot} onChange={e => setManual(e.target.checked)} />
            Aim by hand
          </label>
          </div>
        </>}
      </div>
    </section>
  );
}
