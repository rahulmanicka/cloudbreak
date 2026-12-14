"use client";

import { Maximize2, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CoachChat } from "@/app/(app)/coach/CoachChat";
import { loadTodayCoach } from "@/app/(app)/coach/actions";
import { HelpPill } from "./HelpPill";
import { BreakyAvatar } from "./BreakyAvatar";

type Turn = { role: "user" | "assistant" | "note"; content: string };

/** Wide screens have room for a coach shortcut outside the main content. */
export function FloatingBreaky() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[] | null>(null);

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    let alive = true;
    loadTodayCoach()
      .then((t) => alive && setTurns(t))
      .catch(() => alive && setTurns([]));
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    dialog.current?.close();
  }, [path]);

  if (path.startsWith("/coach") || path.startsWith("/learn/")) return null;

  return (
    <>
      <button
        onClick={() => {
          setTurns(null);
          setOpen(true);
        }}
        aria-label="Talk to Breaky, your AI coach"
        className="coach-shortcut btn-3d fixed bottom-[var(--nav-offset)] right-6 z-10 hidden rounded-full bg-white p-1 xl:block"
      >
        <BreakyAvatar size={52} />
      </button>
      {open && (
        <dialog
          ref={dialog}
          onClose={() => setOpen(false)}
          aria-label="Chat with Breaky"
          onClick={(event) => {
            if (event.target === event.currentTarget) dialog.current?.close();
          }}
          className="cb-sheet fixed inset-auto right-4 bottom-4 m-0 max-h-[85dvh] w-full max-w-md rounded-card bg-cloud text-ink shadow-lift backdrop:bg-ink/30"
        >
          <div className="flex max-h-[85dvh] flex-col">
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <BreakyAvatar size={40} />
              <div className="flex-1">
                <p className="font-black leading-tight">Breaky</p>
                <p className="text-xs font-medium text-ink-soft">AI coach, not a person · saved by day</p>
              </div>
              <HelpPill />
              <Link
                href="/coach"
                onClick={() => dialog.current?.close()}
                aria-label="Open full coach"
                className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-cloud"
              >
                <Maximize2 size={18} />
              </Link>
              <button
                onClick={() => dialog.current?.close()}
                aria-label="Close"
                className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-cloud"
              >
                <X size={20} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-2 pt-4">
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
