"use client";

// Phone-only features. Inside the iPhone app (Capacitor) these call native APIs; on the website they do nothing.
// Plugins are imported lazily so the website never loads them.
import { Capacitor } from "@capacitor/core";

export const isNativeApp = () => Capacitor.isNativePlatform();

// ---- Native glass tab bar (iPhone app) ----
// In the app, the bottom bar is a real iOS UITabBar (ios/App/App/CapacitorView.swift) and the web bars
// (.cove-nav, .app-nav) are hidden. Pages tell it whether to show and which tab is current; native taps call
// window.__cbTab(index). Order matches AppShellController.tabs. Breathe (2) is an action, never "current".
export const NATIVE_TABS = [
  { view: "map", href: "/cove" },
  { view: "today", href: "/cove?view=today" },
  { view: "breath", href: "/cove?breathe=1" },
  { view: "log", href: "/cove?view=log" },
  { view: "room", href: "/cove?view=room" },
] as const;

type TabsMsg = { visible: boolean; tab: number };
type CbWindow = Window & {
  webkit?: { messageHandlers?: { cbTabs?: { postMessage(m: TabsMsg): void } } };
  __cbTab?: (i: number) => void;
  __cbTop?: () => void;
};
let wanted: TabsMsg = { visible: false, tab: -1 };
let overlays = 0;
let pendingHide: ReturnType<typeof setTimeout> | undefined;

function post() {
  (window as CbWindow).webkit?.messageHandlers?.cbTabs?.postMessage({ visible: wanted.visible && overlays === 0, tab: wanted.tab });
}

/** Show the bar with `tab` selected (-1 keeps the current selection), or hide it. */
export function setNativeTabs(visible: boolean, tab = -1) {
  if (!isNativeApp()) return;
  clearTimeout(pendingHide);
  wanted = { visible, tab };
  post();
}

/** Handle native tab taps while this page is showing. Returns the cleanup, which hides the bar
 *  unless the next page shows it right away (so moving between pages doesn't flicker it). */
export function claimNativeTabs(onTab: (i: number) => void, onTop?: () => void): () => void {
  if (!isNativeApp()) return () => {};
  const w = window as CbWindow;
  w.__cbTab = onTab;
  w.__cbTop = onTop;
  const hideNow = () => setNativeTabs(false);
  window.addEventListener("pagehide", hideNow); // full page loads start with no bar
  return () => {
    window.removeEventListener("pagehide", hideNow);
    if (w.__cbTab === onTab) {
      w.__cbTab = undefined;
      w.__cbTop = undefined;
    }
    clearTimeout(pendingHide);
    pendingHide = setTimeout(() => {
      wanted = { visible: false, tab: -1 };
      post();
    }, 120);
  };
}

/** Call while a sheet or full-screen overlay is open; returns the cleanup. */
export function holdNativeTabsHidden(): () => void {
  if (!isNativeApp()) return () => {};
  overlays++;
  post();
  return () => {
    overlays = Math.max(0, overlays - 1);
    post();
  };
}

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
