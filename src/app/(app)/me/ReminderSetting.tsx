"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { clearDailyReminder, isNativeApp, savedReminder, setDailyReminder } from "@/lib/native";

// Only in the iPhone app: a daily check-in reminder at a time the user picks.
export function ReminderSetting() {
  const [native, setNative] = useState(false);
  const [time, setTime] = useState("19:00");
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isNativeApp()) return;
    setNative(true);
    const saved = savedReminder();
    if (saved) {
      setTime(saved);
      setOn(true);
    }
  }, []);

  if (!native) return null;

  async function save(t: string) {
    const ok = await setDailyReminder(t);
    setOn(ok);
    setMsg(
      ok
        ? "Breaky will check in every day."
        : "Notifications are off. Turn them on in iPhone Settings → Cloudbreak.",
    );
  }

  return (
    <div>
      <p className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-ink-soft">
        <Bell size={16} aria-hidden="true" /> Daily check-in reminder
      </p>
      <div className="flex gap-2">
        <input
          type="time"
          aria-label="Daily check-in time"
          value={time}
          onChange={(e) => {
            setTime(e.target.value);
            if (on) save(e.target.value);
          }}
          className="flex-1 rounded-2xl border border-line bg-white px-4 py-3 font-bold"
        />
        <button
          onClick={async () => {
            if (on) {
              await clearDailyReminder();
              setOn(false);
              setMsg("Reminder off.");
            } else await save(time);
          }}
          className={`btn-3d shrink-0 rounded-2xl px-4 font-bold ${on ? "bg-cloud text-ink" : "bg-ink text-white"}`}
        >
          {on ? "Turn off" : "Turn on"}
        </button>
      </div>
      {msg && <p className="mt-1 text-sm font-semibold text-ink-soft">{msg}</p>}
      <p className="mt-1 text-xs text-ink-soft">
        The notification just says &quot;how&apos;s today going?&quot;, nothing about nicotine.
      </p>
    </div>
  );
}
