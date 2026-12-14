import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Tone = "sky" | "grass" | "coral" | "sun" | "ghost";

const TONES: Record<Tone, string> = {
  sky: "bg-ink text-white hover:bg-sky-dark",
  grass: "bg-grass-dark text-white hover:bg-ink",
  coral: "bg-coral-dark text-white hover:bg-ink",
  sun: "bg-sun text-ink",
  ghost: "bg-white text-sky-dark ring-1 ring-line",
};

const BASE =
  "btn-3d inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-extrabold disabled:opacity-50 disabled:shadow-none";

export function Button({ tone = "sky", className = "", ...p }: ComponentProps<"button"> & { tone?: Tone }) {
  return <button className={`${BASE} ${TONES[tone]} ${className}`} {...p} />;
}

export function ButtonLink({ tone = "sky", className = "", ...p }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return <Link className={`${BASE} ${TONES[tone]} ${className}`} {...p} />;
}

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`card p-4 ${className}`}>{children}</div>;
}

export function Field({ label, ...p }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink-soft">{label}</span>
      <input
        className="min-w-0 w-full rounded-2xl border border-muted bg-white px-4 py-3 text-base font-medium outline-none transition focus:border-sky focus:ring-4 focus:ring-sky-soft"
        {...p}
      />
    </label>
  );
}

export function DemoTag() {
  return <span className="text-xs font-bold text-ink-soft">Sample post · demo data</span>;
}
