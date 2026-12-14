import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Breaky, Icon3D } from "@/components/BreakyAvatar";

const MILESTONES = [1, 3, 7, 14, 30, 60, 90, 180, 365];

export function StatTiles({
  days,
  until,
  freeLabel,
  savedCents,
  weeklyCents,
}: {
  days: number | null;
  until: number;
  freeLabel: string;
  savedCents: number | null;
  weeklyCents: number;
}) {
  const next = MILESTONES.find((m) => m > (days ?? 0));
  const progress = days === null ? 0 : next ? days / next : 1;
  return (
    <section aria-label="Quit plan">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-xl font-black">Total progress</h2>
        <Link href="/onboarding" className="flex min-h-11 items-center text-sm font-extrabold text-sky-dark hover:underline">
          {days === null ? "Set quit day" : "Edit plan"} <ChevronRight size={16} />
        </Link>
      </div>
      {days === null ? (
        <p>You can check in anytime. Set a quit day to see an estimate of your savings.</p>
      ) : until > 0 ? (
        <p>Your quit day is {until === 1 ? "tomorrow" : `in ${until} days`}.</p>
      ) : (
        <div className="flex items-center justify-around gap-3">
          <div className="goal-ring">
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-sky-soft)" strokeWidth="7" />
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-brand)" strokeWidth="7"
                pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress * 100}
                strokeLinecap="round" />
            </svg>
            <Breaky size={48} pose={days > 0 ? "cheer" : "wave"} />
            <strong className="text-2xl font-black leading-none tabular-nums">{days} {days === 1 ? "day" : "days"}</strong>
            <p className="text-sm font-bold">{freeLabel}</p>
          </div>
          <div className="min-w-0 space-y-3">
            <div>
              <p className="flex items-center gap-1 text-sm font-bold text-ink-soft"><Icon3D name="calendar" size={24} /> Next goal</p>
              <p className="text-xl font-black">{next ? `${next} ${next === 1 ? "day" : "days"}` : "One year reached"}</p>
            </div>
            {savedCents === null ? (
              <Link className="block text-sm font-bold text-sky-dark hover:underline" href="/onboarding">Add spending to see savings</Link>
            ) : (
              <div>
                <p className="flex items-center gap-1 text-sm font-bold text-ink-soft"><Icon3D name="coins" size={24} /> Est. savings</p>
                <p className="text-xl font-black tabular-nums">
                  {(savedCents / 100).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 })}
                </p>
                <p className="text-xs text-ink-soft">${(weeklyCents / 700).toFixed(2)} per day without use</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
