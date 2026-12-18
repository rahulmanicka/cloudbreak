"use client";

import { Maximize2, Minimize2, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CoachChat } from "@/app/(app)/coach/CoachChat";
import { loadTodayCoach } from "@/app/(app)/coach/actions";
import { haptic, holdNativeTabsHidden } from "@/lib/native";
import { HelpPill } from "./HelpPill";
import { BreakyAvatar } from "./BreakyAvatar";

type Turn = { role: "user" | "assistant" | "note"; content: string };

/** Breaky, always one tap away: a buddy button above the tab bar that opens a chat sheet from the bottom.
 *  The sheet starts at about 60% of the screen and can be expanded to full screen. */
export function FloatingBreaky() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [turns, setTurns] = useState<Turn[] | null>(null);
  const [tucked, setTucked] = useState(false);

  // Tuck away while scrolling down to read (so it never sits on a post's buttons); back on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (Math.abs(y - last) < 8) return;
        setTucked(y > last && y > 120);
        last = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    dialog.current?.focus(); // focus the sheet itself, not its first button (no stray focus ring on open)
    document.body.style.overflow = "hidden";
    const release = holdNativeTabsHidden(); // the glass tab bar would cover the message box
    let alive = true;
    loadTodayCoach()
      .then((t) => alive && setTurns(t))
      .catch(() => alive && setTurns([]));
    return () => {
      alive = false;
      document.body.style.overflow = "";
      release();
    };
  }, [open]);

  // When the keyboard is up, fit the sheet into the space above it, so the conversation stays in view
  // instead of iOS pushing the whole sheet up off the screen.
  useEffect(() => {
    const vv = window.visualViewport;
    const el = dialog.current;
    if (!open || !vv || !el) return;
    const fit = () => {
      const keyboard = window.innerHeight - vv.height > 120;
      if (!keyboard) {
        for (const p of ["top", "bottom", "height", "padding-top", "padding-bottom"]) el.style.removeProperty(p);
        return;
      }
      // Stay clear of the status bar / Dynamic Island; the keyboard already covers the home indicator.
      const safeTop = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--safe-top")) || 0;
      const room = vv.height - (full ? 0 : safeTop);
      const h = full ? room : Math.min(window.innerHeight * 0.62, room);
      el.style.top = `${vv.offsetTop + vv.height - h}px`;
      el.style.bottom = "auto";
      el.style.height = `${h}px`;
      el.style.paddingBottom = "0px";
      if (full) el.style.paddingTop = `${safeTop}px`;
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [open, full]);

  useEffect(() => {
    setOpen(false);
    dialog.current?.close();
  }, [path]);

  if (path.startsWith("/coach") || path.startsWith("/learn/")) return null;

  const close = () => dialog.current?.close();
  const toggleFull = () => {
    setFull((f) => !f);
    haptic("tap");
  };

  return (
    <>
      <button
        onClick={() => {
          setTurns(null);
          setFull(false);
          setOpen(true);
          haptic("tap");
        }}
        aria-label="Talk to Breaky, your AI coach"
        aria-haspopup="dialog"
        data-tucked={tucked}
        className="coach-shortcut btn-3d fixed right-4 z-20 rounded-full bg-white p-1 ring-4 ring-sky-soft"
      >
        <BreakyAvatar size={52} />
        <span className="absolute -right-0.5 -top-0.5 size-4 rounded-full bg-grass ring-2 ring-white" aria-hidden="true" />
      </button>
      {open && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          aria-label="Chat with Breaky"
          data-full={full}
          tabIndex={-1}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          className="breaky-sheet cb-sheet text-ink"
        >
          <div className="flex h-full flex-col">
            <button
              onClick={toggleFull}
              aria-label={full ? "Make chat smaller" : "Expand chat to full screen"}
              className="mx-auto mt-2 grid h-5 w-16 place-items-center"
            >
              <span className="h-1.5 w-10 rounded-full bg-line" />
            </button>
            <div className="flex items-center gap-3 border-b border-line px-4 pb-3 pt-1">
              <BreakyAvatar size={40} />
              <div className="min-w-0 flex-1">
                <p className="font-black leading-tight">Breaky</p>
                <p className="text-xs font-medium text-ink-soft">AI coach, not a person · saved by day</p>
              </div>
              <HelpPill />
              <button
                onClick={toggleFull}
                aria-label={full ? "Make chat smaller" : "Expand chat to full screen"}
                className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-white"
              >
                {full ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
              <button
                onClick={close}
                aria-label="Close chat"
                className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-4 pb-2 pt-4">
              {turns === null ? (
                <p className="py-10 text-center text-sm text-ink-soft">Loading…</p>
              ) : (
                <CoachChat initial={turns} readOnly={false} compact />
              )}
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}
