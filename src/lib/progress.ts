const MS_PER_DAY = 86_400_000;

/** Calendar day (YYYY-MM-DD) for an instant, in the user's own timezone. */
export function dayKey(at: Date, tz: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
  } catch {
    return at.toISOString().slice(0, 10); // unknown tz string: fall back to UTC
  }
}

/** Whole calendar days between two YYYY-MM-DD keys (b - a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / MS_PER_DAY);
}

export function lastSevenDays(activity: Date[], tz: string, now = new Date()): { day: string; label: string; active: boolean }[] {
  const active = new Set(activity.map((d) => dayKey(d, tz)));
  const today = dayKey(now, tz);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.parse(today + "T12:00:00Z") - (6 - i) * MS_PER_DAY);
    const key = d.toISOString().slice(0, 10);
    return { day: key, label: "SMTWTFS"[d.getUTCDay()], active: active.has(key) };
  });
}

export const XP = {
  lessonComplete: 10,
  perCorrectAnswer: 5,
  perfectBonus: 5,
} as const;

export function lessonXp(correct: number, total: number): number {
  return XP.lessonComplete + correct * XP.perCorrectAnswer + (total > 0 && correct === total ? XP.perfectBonus : 0);
}

/** Count only explicit entries. Neither gaps nor use remove credit for another day. */
export function quitProgress(quitDay: string | null, today: string, logs: Record<string, boolean>, weeklyCents = 0) {
  if (!quitDay) return { days: null, until: 0, saved: null };
  const days = Object.entries(logs).filter(([day, used]) => day >= quitDay && day <= today && used === false).length;
  return {
    days,
    until: daysBetween(today, quitDay),
    saved: weeklyCents > 0 ? Math.floor((days * weeklyCents) / 7) : null,
  };
}

export function recentWeeks(today: string, logs: Record<string, boolean>) {
  return [0, 7].map(offset => Array.from({ length: 7 }, (_, i) => {
    const day = new Date(Date.parse(today) - (offset + 6 - i) * MS_PER_DAY).toISOString().slice(0, 10);
    return { day, used: logs[day] ?? null };
  }));
}
