"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { haptic } from "@/lib/native";
import { Breaky } from "./BreakyAvatar";

const TOTAL = 300;
const KEY = "cb-sos-deadline";
const remaining = (end: number) => Math.max(0, Math.min(TOTAL, Math.ceil((end - Date.now()) / 1000)));

function saveClock(value: number) {
  // Only a deadline or a paused duration, never account or health information.
  try {
    if (value) sessionStorage.setItem(KEY, String(value));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* The timer also works without browser storage. */
  }
}

export function CravingTimer() {
  const [left, setLeft] = useState(TOTAL);
  const [deadline, setDeadline] = useState(0);
  useEffect(() => {
    try {
      const saved = Number(sessionStorage.getItem(KEY));
      if (saved > Date.now() && saved <= Date.now() + TOTAL * 1000) {
        setDeadline(saved);
        setLeft(remaining(saved));
      } else if (saved < 0 && saved >= -TOTAL) setLeft(-saved);
      else saveClock(0);
    } catch {
      /* Storage is optional. */
    }
  }, []);

  useEffect(() => {
    if (!deadline) return;
    function tick() {
      const seconds = remaining(deadline);
      setLeft(seconds);
      if (!seconds) {
        saveClock(0);
        setDeadline(0);
        haptic("success");
      }
    }
    const timer = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  function toggle() {
    if (deadline) {
      const seconds = remaining(deadline);
      setDeadline(0);
      setLeft(seconds);
      saveClock(-seconds);
    } else {
      const duration = left || TOTAL;
      const end = Date.now() + duration * 1000;
      setLeft(duration);
      setDeadline(end);
      saveClock(end);
    }
    haptic("tap");
  }

  const done = left === 0;
  const label = deadline ? "Pause" : done ? "Start again" : left < TOTAL ? "Resume" : "Start timer";
  const phase = (TOTAL - left) % 10;
  const Action = deadline ? Pause : Play;
  return (
    <div className="timer">
      <div className="timer-dial" data-breath={deadline ? (phase < 4 ? "in" : "out") : "idle"}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="46" fill="none" stroke="var(--color-sky-soft)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={done ? "var(--color-grass)" : "var(--color-brand)"}
            pathLength="300"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray="300"
            strokeDashoffset={done ? 0 : TOTAL - left}
          />
        </svg>
        <Breaky size={80} pose={done ? "cheer" : deadline ? "calm" : "wave"} />
        <span role="timer" className="text-4xl font-black leading-none tabular-nums">
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
        <span className="mt-1 text-sm font-bold text-ink-soft" role="status">
          {done
            ? "You did it!"
            : deadline
              ? phase < 4
                ? "Breathe in"
                : "Breathe out"
              : left < TOTAL
                ? "Paused"
                : "With Breaky"}
        </span>
      </div>
      <div className="flex items-center justify-center gap-2">
        <button
          className="btn-3d inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-extrabold text-white hover:bg-sky-dark"
          onClick={toggle}
        >
          <Action size={16} fill="currentColor" aria-hidden="true" /> {label}
        </button>
        {!deadline && left < TOTAL && !done && (
          <button
            className="grid size-11 place-items-center rounded-full bg-cloud"
            aria-label="Reset timer"
            onClick={() => {
              setLeft(TOTAL);
              saveClock(0);
            }}
          >
            <RotateCcw size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
