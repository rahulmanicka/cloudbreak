"use client";

import { useState } from "react";
import { haptic } from "@/lib/native";

const LOOP = "M190 148 C160 142 140 130 118 122 C90 112 70 100 82 80 C98 56 152 54 184 74 C214 94 212 128 190 148 Z";
const MOST = 4;

/**
 * Tap to send dopamine around the reward pathway. Each repeat leaves the loop thicker.
 * A simplified picture of the idea in the NIDA source (nicotine, dopamine, repeat), not anatomy.
 */
export function BrainLoop() {
  const [taps, setTaps] = useState(0);
  const strength = Math.min(taps, MOST);

  return (
    <figure className="mb-6 rounded-card bg-sky-soft p-4">
      {/* A new key restarts the SVG clock, so the dots run again on every tap. */}
      <svg key={taps} viewBox="24 12 264 206" className="w-full" role="img"
        aria-label={`Simplified brain with its reward loop. ${taps ? `Repeated ${taps} ${taps === 1 ? "time" : "times"}.` : "Not active yet."}`}>
        <g fill="var(--color-coral-soft)" stroke="var(--color-coral)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M176 150 C184 172 184 192 180 210 L206 210 C206 190 208 172 216 152 Z" />
          <path d="M204 160 C214 146 262 142 266 160 C268 182 220 190 206 176 C202 170 202 164 204 160 Z" />
          <path d="M58 128 C34 112 34 76 62 62 C70 36 108 24 134 34 C160 16 204 22 220 44 C252 48 274 78 264 106 C278 130 258 154 230 152 C214 164 180 164 162 152 C140 164 112 160 104 144 C84 150 64 144 58 128 Z" />
        </g>
        <g fill="none" stroke="var(--color-coral)" strokeWidth="3" strokeLinecap="round" opacity=".45">
          <path d="M62 62 C74 58 84 62 88 70 M134 34 C124 42 124 50 130 56 M220 44 C208 44 200 50 200 60" />
          <path d="M264 106 C250 100 238 104 234 114 M230 152 C224 144 226 134 234 130 M104 144 C104 136 110 132 118 134 M48 98 C56 94 64 96 68 102" />
          <path d="M222 166 C234 160 248 160 256 164 M218 174 C232 170 246 170 256 172" />
        </g>
        <path d={LOOP} fill="none" stroke="var(--color-sun)" strokeLinejoin="round"
          strokeWidth={4 + strength * 2.5} strokeDasharray={taps ? undefined : "2 9"} strokeLinecap="round" />
        {taps > 0 && [0, 0.3, 0.6, 0.9].map((begin) => (
          <circle className="motion-reduce:hidden" key={begin} r="7" fill="var(--color-coral-dark)" stroke="white" strokeWidth="2" opacity="0">
            <set attributeName="opacity" to="1" begin={`${begin}s`} />
            <animateMotion dur="1.8s" begin={`${begin}s`} repeatCount="2" path={LOOP} />
            <set attributeName="opacity" to="0" begin={`${begin + 3.6}s`} />
          </circle>
        ))}
        <text x="144" y="106" textAnchor="middle" fontSize="16" fontWeight="900" fill="var(--color-ink)">
          {taps ? "Dopamine" : "Reward loop"}
        </text>
      </svg>
      <figcaption className="mt-3 flex items-center justify-between gap-3">
        <span role="status" className="font-bold leading-snug">
          {taps === 0 ? "See what nicotine does in your brain." :
            taps === 1 ? "Nicotine sets off dopamine. Your brain takes note." :
              "Every repeat makes the loop stronger. That’s a habit forming."}
        </span>
        <button className="btn-3d min-h-11 shrink-0 rounded-control bg-coral-dark px-4 font-black text-white"
          onClick={() => { haptic("tap"); setTaps(taps + 1); }}>
          {taps ? "Again" : "Show me"}
        </button>
      </figcaption>
    </figure>
  );
}
