import { ChevronRight, LogOut, GraduationCap, Gamepad2, Map } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { logout } from "@/app/(auth)/actions";
import { Album } from "./Album";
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

export default async function Me() {
  const user = await requireUser();
  const d = await db();
  const today = dayKey(new Date(), user.tz);
  const [lessons, checkins, activity, collected] = await Promise.all([
    d.collection("lessonProgress").countDocuments({ userId: user._id }),
    d.collection("checkins").find({ userId: user._id }).project({ day: 1, used: 1, less: 1, level: 1 }).toArray(),
    activityDates(user._id),
    d.collection("breaks").distinct<string>("id", { userId: user._id }),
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
  const amounts: Record<string, boolean> = {};
  for (const c of checkins) if (c.used === true && typeof c.less === "boolean") amounts[c.day] = c.less;
  for (const c of checkins) if (typeof c.used === "boolean") logs[c.day as string] = c.used;
  const cravings: Record<string, number> = {};
  for (const c of checkins) if (typeof c.level === "number") cravings[c.day as string] = c.level;
  const days = countDays(activity, user.tz);
  const q = quittingInfo(user.quitting);

  return (
    <div className="workspace space-y-5 md:space-y-0">
      <div className="space-y-4">
        <section className="card profile-sky overflow-hidden text-center">
          <Album current={user.postcard ?? "surf"} collected={collected} />
          <div className="p-5">
            <h1 className="text-2xl font-black">{user.username}</h1>
            <div className="mt-4 grid grid-cols-3 divide-x divide-line">
              <Stat value={days} label={days === 1 ? "day showing up" : "days showing up"} />
              <Stat value={user.xp} label="XP" />
              <Stat value={lessons} label={lessons === 1 ? "lesson done" : "lessons done"} />
            </div>
          </div>
        </section>
        <div className="card divide-y divide-line px-4">
          <Link href="/cove?view=room" className="flex min-h-16 items-center gap-3 font-black">
            <Image alt="" src={`/breaky/${user.cove?.outfit ?? "wave"}.webp`} width={44} height={44} unoptimized />
            <span className="flex-1">Customize Breaky</span><ChevronRight size={18} />
          </Link>
          <Link href="/play" className="flex min-h-16 items-center gap-3 font-black">
            <Gamepad2 className="text-sky-dark" /><span className="flex-1">Games & off-screen ideas</span><ChevronRight size={18} />
          </Link>
          <Link href="/cove?tour=1" className="flex min-h-16 items-center gap-3 font-black">
            <Map className="text-sky-dark" /><span className="flex-1">Take the Cove tour</span><ChevronRight size={18} />
          </Link>
          <Link href="/school" className="flex min-h-16 items-center gap-3 font-black">
            <GraduationCap className="text-sky-dark" /><span className="flex-1">{user.schoolOffice ? "School dashboard" : "School completion code"}</span><ChevronRight size={18} />
          </Link>
        </div>
        <HabitCalendar amounts={amounts} logs={logs} cravings={cravings} today={today} />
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
