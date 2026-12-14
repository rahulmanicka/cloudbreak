import { ChevronRight, LogOut } from "lucide-react";
import Link from "next/link";
import { logout } from "@/app/(auth)/actions";
import { SkyScene, skyStage } from "@/components/BreakySky";
import { INTERESTS, cleanInterests } from "@/content/interests";
import { quittingInfo } from "@/content/quitting";
import { activityDates, countDays } from "@/lib/activity";
import { db, users } from "@/lib/db";
import { dayKey } from "@/lib/progress";
import { requireUser } from "@/lib/session";
import { ContactLine } from "@/components/LegalPage";
import { HabitCalendar } from "../home/HabitCalendar";
import { BlockedList } from "./BlockedList";
import { ReminderSetting } from "./ReminderSetting";
import { DeleteAccount, UsernameForm } from "./ProfileForms";
import { ShareBreaky } from "./ShareBreaky";

// Profile + settings: your Breaky on its full sky, sharing, your calendar, and account controls.
export default async function Me() {
  const user = await requireUser();
  const d = await db();
  const today = dayKey(new Date(), user.tz);
  const [lessons, checkins, activity] = await Promise.all([
    d.collection("lessonProgress").countDocuments({ userId: user._id }),
    d.collection("checkins").find({ userId: user._id }).project({ day: 1, used: 1, level: 1 }).toArray(),
    activityDates(user._id),
  ]);
  const blockedDocs = user.blockedIds?.length
    ? await (
        await users()
      )
        .find({ _id: { $in: user.blockedIds } })
        .project<{ _id: import("mongodb").ObjectId; username: string }>({ username: 1 })
        .toArray()
    : [];
  const blocked = blockedDocs.map((b) => ({ id: b._id.toString(), name: b.username }));
  const logs: Record<string, boolean> = {};
  for (const c of checkins) if (typeof c.used === "boolean") logs[c.day as string] = c.used;
  const cravings: Record<string, number> = {};
  for (const c of checkins) if (typeof c.level === "number") cravings[c.day as string] = c.level;
  const days = countDays(activity, user.tz);
  const { index, stage, next, progress } = skyStage(days);
  const q = quittingInfo(user.quitting);

  return (
    <div className="workspace space-y-5 md:space-y-0">
      <div className="space-y-4">
        <section className="card profile-sky overflow-hidden text-center">
          <SkyScene index={index} pose={index >= 3 ? "cheer" : "proud"} height={200} lift={12} breakySize={144} />
          <div className="p-5">
            <h1 className="text-2xl font-black">{user.username}</h1>
            <p className="mt-1 text-sm font-bold text-ink-soft">
              Level {index + 1} · {stage.name}
            </p>
            <div className="mt-5 grid grid-cols-3 divide-x divide-line">
              <Stat value={days} label={days === 1 ? "day showing up" : "days showing up"} />
              <Stat value={user.xp} label="XP" />
              <Stat value={lessons} label={lessons === 1 ? "lesson done" : "lessons done"} />
            </div>
            {next ? (
              <div className="mx-auto mt-4 max-w-xs">
                <div className="h-2.5 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-sun"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
                <p className="mt-1 text-xs font-semibold text-ink-soft">
                  {next.min - days} more {next.min - days === 1 ? "day" : "days"} until {next.name.toLowerCase()}
                </p>
              </div>
            ) : (
              <p className="mt-3 text-sm font-semibold text-ink-soft">{stage.note}</p>
            )}
            <div className="mt-1 [&>button]:bg-sky-soft">
              <ShareBreaky />
            </div>
          </div>
        </section>

        <HabitCalendar logs={logs} cravings={cravings} today={today} />
      </div>
      <div className="space-y-5">
        <section className="card space-y-5 p-5">
          <h2 className="text-lg font-black">Settings</h2>
          <UsernameForm current={user.username} />
          <Link href="/onboarding" className="flex items-center gap-3 rounded-2xl bg-cloud p-3">
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink-soft">Quit plan</p>
              <p className="font-bold">
                {q.label}
                {user.quitDate &&
                  ` · ${user.quitDate.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}`}
                {user.weeklySpendCents ? ` · $${Math.round(user.weeklySpendCents / 100)}/week` : ""}
              </p>
              {!!user.interests?.length && (
                <p className="text-sm text-ink-soft">
                  Cares about:{" "}
                  {cleanInterests(user.interests)
                    .map((k) => INTERESTS[k].label)
                    .join(", ")}
                </p>
              )}
            </div>
            <span className="flex items-center text-sm font-bold text-sky-dark">
              Edit <ChevronRight size={18} />
            </span>
          </Link>
          <ReminderSetting />
          <BlockedList people={blocked} />
          {user.role === "admin" && (
            <Link className="block font-bold text-sky-dark" href="/admin/moderation">
              Moderation queue
            </Link>
          )}
          <form action={logout}>
            <button className="btn-3d flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3 font-bold text-ink ring-1 ring-line">
              <LogOut size={18} /> Log out
            </button>
          </form>
        </section>

        <section className="space-y-2">
          <ContactLine />
          <p className="flex justify-center gap-4 text-sm font-bold text-sky-dark">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
          </p>
        </section>

        <DeleteAccount />
      </div>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="px-1">
      <p className="text-2xl font-black leading-none text-ink">{value}</p>
      <p className="mt-1 text-xs font-bold leading-tight text-ink-soft">{label}</p>
    </div>
  );
}
