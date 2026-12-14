import { History } from "lucide-react";
import Link from "next/link";
import { Breaky } from "@/components/BreakyAvatar";
import { dayKey } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { DeleteChat } from "./DeleteChat";
import { listCoachDays, loadCoachDay } from "./actions";
import { CoachChat } from "./CoachChat";

function dayLabel(day: string, today: string): string {
  const diff = Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return new Date(day + "T12:00:00Z").toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function CoachPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; history?: string }>;
}) {
  const user = await requireUser();
  const sp = await searchParams;
  const today = dayKey(new Date(), user.tz);
  const day = sp.day && /^\d{4}-\d{2}-\d{2}$/.test(sp.day) ? sp.day : today;
  const isToday = day === today;
  const [turns, days] = await Promise.all([loadCoachDay(day), listCoachDays()]);

  if (sp.history) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black">Chat history</h1>
          <Link href="/coach" className="text-sm font-bold text-sky-dark">
            Back to today
          </Link>
        </div>
        <p className="text-sm text-ink-soft">
          Breaky saves one conversation per day. You can delete any conversation.
        </p>
        {days.length === 0 && (
          <p className="py-8 text-center text-ink-soft">
            Your conversations will appear here after you message Breaky.
          </p>
        )}
        <ul className="card divide-y divide-line">
          {days.map((d) => (
            <li key={d.day} className="flex flex-wrap items-center gap-3 p-4">
              <Link href={`/coach?day=${d.day}`} className="min-w-0 flex-1">
                <p className="font-bold">{dayLabel(d.day, today)}</p>
                <p className="truncate text-sm text-ink-soft">{d.preview}</p>
              </Link>
              <DeleteChat day={d.day} label={dayLabel(d.day, today)} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className="flex min-h-[min(72dvh,44rem)] flex-col">
      <div className="mb-4 flex items-center gap-3">
        {(!isToday || turns.length > 0) && <Breaky size={56} className="shrink-0" pose="wave" />}
        <div className="flex-1">
          <h1 className="text-2xl font-black leading-tight">
            {isToday ? "Breaky" : dayLabel(day, today)}
          </h1>
          <p className="text-xs font-medium text-ink-soft">AI coach · Chats save by day. Delete anytime.</p>
        </div>
        <Link
          href="/coach?history=1"
          className="flex min-h-11 items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-semibold text-ink-soft ring-1 ring-line hover:text-sky-dark"
        >
          <History size={16} aria-hidden="true" /> History
        </Link>
      </div>

      {/* key: remount when switching days so the chat state matches the selected day */}
      <CoachChat
        key={day}
        initial={turns.map((t) => ({ role: t.role, content: t.content }))}
        readOnly={!isToday}
      />

      {!isToday && (
        <Link href="/coach" className="mt-6 text-center text-sm font-bold text-sky-dark">
          Go to today&apos;s check-in
        </Link>
      )}
      <p className="mt-3 text-center text-xs text-ink-soft">
        Breaky can be wrong. For medical questions, talk to a doctor. In danger? Call or text 988.
      </p>
    </div>
  );
}
