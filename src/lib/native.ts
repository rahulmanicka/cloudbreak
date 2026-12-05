"use client";

// Phone-only features. Inside the iPhone app (Capacitor) these call native APIs; on the website they do nothing.
// Plugins are imported lazily so the website never loads them.
import { Capacitor } from "@capacitor/core";

export const isNativeApp = () => Capacitor.isNativePlatform();

export async function haptic(kind: "tap" | "success") {
  if (!isNativeApp()) return;
  try {
    const { Haptics, ImpactStyle, NotificationType } = await import("@capacitor/haptics");
    if (kind === "success") await Haptics.notification({ type: NotificationType.Success });
    else await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // vibration is a nice-to-have; never break the screen over it
  }
}

const REMINDER_ID = 1;
const STORE_KEY = "cb_reminder"; // "HH:MM" when on

// The text shows on the lock screen, where a parent or friend might see it, so it never mentions
// nicotine, vaping or quitting.
const REMINDER = { title: "Breaky", body: "Hey, how's today going? Tap to check in." };

export function savedReminder(): string | null {
  return typeof localStorage === "undefined" ? null : localStorage.getItem(STORE_KEY);
}

/** Turn on (or move) the daily check-in reminder. Returns false if the user didn't allow notifications. */
export async function setDailyReminder(time: string): Promise<boolean> {
  const m = /^(\d{2}):(\d{2})$/.exec(time);
  if (!isNativeApp() || !m) return false;
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  let perm = await LocalNotifications.checkPermissions();
  if (perm.display !== "granted") perm = await LocalNotifications.requestPermissions();
  if (perm.display !== "granted") return false;
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
  await LocalNotifications.schedule({
    notifications: [
      {
        id: REMINDER_ID,
        ...REMINDER,
        // `on` repeats: every day at this hour and minute, in the phone's own time zone
        schedule: { on: { hour: Number(m[1]), minute: Number(m[2]) }, allowWhileIdle: true },
      },
    ],
  });
  localStorage.setItem(STORE_KEY, time);
  return true;
}

export async function clearDailyReminder() {
  if (!isNativeApp()) return;
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
  localStorage.removeItem(STORE_KEY);
}
