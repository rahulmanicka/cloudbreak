"use client";

import { ChevronLeft, ChevronRight, Minus, Check } from "lucide-react";
import { Breaky } from "@/components/BreakyAvatar";
import { choices } from "./cravings";
import { recentWeeks } from "@/lib/progress";
import { useState } from "react";

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const iso = (date: Date) => date.toISOString().slice(0, 10);

export function HabitCalendar({ logs, cravings = {}, today, amounts }: { amounts: Record<string, boolean>; logs: Record<string, boolean>; cravings?: Record<string, number>; today: string }) {
  const [selected, setSelected] = useState(today);
  const [offset, setOffset] = useState(0);
  const [year, month] = today.split("-").map(Number);
  const date = (day: number) => new Date(Date.UTC(year, month - 1 + offset, day));
  const first = date(1);
  const last = new Date(Date.UTC(year, month + offset, 0)).getUTCDate();
  const keys = Array.from({ length: last }, (_, i) => iso(date(i + 1)));
  const active = keys.includes(selected) ? selected : keys.find((key) => key in cravings || key in logs) ?? keys[0];
  const choice = choices[cravings[active] - 1];
  const free = keys.filter((k) => logs[k] === false).length;
  const used = keys.filter((k) => logs[k] === true).length;
  const weeks = recentWeeks(today, logs);
  function description() {
    if (logs[active] === false) return "Nicotine-free";
    if (logs[active] === undefined) return choice ? "No use log" : "No check-in";
    if (amounts[active] === true) return "Used less than usual";
    return amounts[active] === false ? "Used same or more" : "Used nicotine";
  }

  return (
    <section className="card p-4" aria-label="Check-in calendar">
      <div className="flex items-center justify-between gap-1">
        <h2 className="flex-1 text-lg font-black" aria-live="polite">
          {monthName.format(first)}
        </h2>
        {offset < 0 && (
          <button className="min-h-11 text-sm font-bold text-sky-dark" onClick={() => { setOffset(0); setSelected(today); }}>
            Today
          </button>
        )}
        <button
          className="grid size-11 place-items-center rounded-full hover:bg-cloud"
          aria-label="Previous month"
          onClick={() => setOffset(offset - 1)}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          className="grid size-11 place-items-center rounded-full enabled:hover:bg-cloud disabled:opacity-40"
          aria-label="Next month"
          disabled={offset === 0}
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-2 text-center text-sm font-bold text-ink-soft">
        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: first.getUTCDay() }, (_, i) => (
          <span key={i} />
        ))}
        {keys.map((key, i) => {
          const v = logs[key];
          const craving = choices[cravings[key] - 1];
          return (
            <button
              key={key}
              onClick={() => setSelected(key)}
              disabled={key > today}
              aria-pressed={key === active}
              aria-label={`${key}, ${v === false ? "nicotine-free" : v ? "used" : "no use log"}${craving ? ", craving " + craving.label : ""}`}
              aria-current={key === today ? "date" : undefined}
              className={`relative mx-auto grid min-h-11 w-full place-items-center rounded-control aria-pressed:ring-2 aria-pressed:ring-sky-dark aria-[current=date]:font-black ${
                v === false
                  ? "rounded-full bg-grass-soft text-grass-dark"
                  : v === true
                    ? "bg-sun-soft text-ink"
                    : key > today
                      ? "text-muted"
                      : "rounded-full"
              }`}
            >
              {craving ? <Breaky size={34} pose={craving.pose} /> : i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-4 rounded-control bg-cloud p-3 text-center text-sm font-bold" role="status">
        {new Date(active).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
        {" · "}{description()}
        {choice && ` · Craving level ${choice.label.toLowerCase()}`}
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm font-bold">
        <span className="flex items-center gap-1">
          <Check size={18} className="rounded-full bg-grass-soft text-grass-dark" />
          {free} nicotine-free
        </span>
        <span className="flex items-center gap-1">
          <Minus size={18} className="rounded bg-sun-soft" />
          {used} used
        </span>
      </div>
      {offset === 0 && Object.keys(logs).length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <h3 className="font-black">Your last two weeks</h3>
          {weeks.map((week, i) => {
            const entries = week.filter(d => d.used !== null);
            const count = entries.filter(d => d.used).length;
            const less = entries.filter(d => d.used && amounts[d.day]).length;
            return (
              <div key={i} className="mt-3">
                <div className="flex justify-between gap-2 text-sm font-bold">
                  <span>{i ? "Previous 7 days" : "Last 7 days"}</span>
                  <span>{entries.length ? `Used on ${count} of ${entries.length} logged` : "No entries"}</span>
                </div>
                {less > 0 && <p className="text-sm font-bold text-grass-dark">Less than usual on {less} {less === 1 ? "day" : "days"}</p>}
                <div className="mt-1 flex gap-1" aria-hidden>
                  {week.map(d => <div key={d.day} className={`h-2 flex-1 rounded-full ${d.used === null ? "bg-line" : d.used ? "bg-sun" : "bg-grass"}`} />)}
                </div>
              </div>
            );
          })}
          <p className="mt-3 text-sm text-ink-soft">Gray days have no entry. Only days you log count.</p>
        </div>
      )}
    </section>
  );
}
