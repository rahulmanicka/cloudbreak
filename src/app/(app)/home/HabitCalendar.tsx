"use client";

import { ChevronLeft, ChevronRight, Minus, Check } from "lucide-react";
import { Breaky } from "@/components/BreakyAvatar";
import { choices } from "./cravings";
import { useState } from "react";

const monthName = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
const iso = (date: Date) => date.toISOString().slice(0, 10);

export function HabitCalendar({ logs, cravings = {}, today }: { logs: Record<string, boolean>; cravings?: Record<string, number>; today: string }) {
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
  const countUseDays = (start: number) =>
    Array.from({ length: 7 }, (_, i) => logs[iso(new Date(Date.parse(today) - (start + i) * 86400000))]).filter(
      (v) => v === true,
    ).length;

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
        {" · "}{logs[active] === false ? "Nicotine-free" : logs[active] ? "Used nicotine" : choice ? "No use log" : "No check-in"}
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
      <p className="mt-3 text-center text-sm text-ink-soft">
        {offset === 0 && Object.keys(logs).length
          ? `Use days · ${countUseDays(0)} in the last 7 days, ${countUseDays(7)} in the previous 7`
          : free + used === 0
            ? "No check-ins this month."
            : `${free + used} ${free + used === 1 ? "check-in" : "check-ins"} this month`}
      </p>
    </section>
  );
}
