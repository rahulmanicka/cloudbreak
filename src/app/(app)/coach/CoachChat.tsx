"use client";

import { ArrowUp, ArrowUpRight, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { BreakyAvatar } from "@/components/BreakyAvatar";
import { CrisisCard } from "@/components/CrisisCard";
import { askCoach } from "./actions";

type Line =
  | { role: "user" | "assistant"; content: string }
  | { role: "note"; content: string }
  | { role: "crisis" }
  | { role: "system"; content: string };

const STARTERS = [
  "I'm craving right now",
  "Day 2 and I'm so irritable",
  "I slipped yesterday",
  "How do I tell my parents?",
];

export function CoachChat({
  initial,
  readOnly,
  compact = false,
}: {
  initial: { role: "user" | "assistant" | "note"; content: string }[];
  readOnly: boolean;
  compact?: boolean; // inside the floating Breaky sheet
}) {
  const [lines, setLines] = useState<Line[]>(initial);
  const [draft, setDraft] = useState("");
  const [pending, start] = useTransition();
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Prefill from the home "Today" card (/coach?m=...). Nothing is sent until the user taps Send.
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get("m");
    if (m && !readOnly) setDraft(m.slice(0, 800));
  }, [readOnly]);

  // Braces matter: newer Chrome returns a Promise from scrollIntoView, and returning that from an
  // effect makes React treat it as a cleanup function ("destroy is not a function" crash).
  useEffect(() => {
    if (lines.length) end.current?.scrollIntoView({ block: "end" });
  }, [lines, pending]);

  function send(text: string) {
    const msg = text.trim();
    if (!msg || pending || readOnly) return;
    setLines((l) => [...l, { role: "user", content: msg }]);
    setDraft("");
    start(async () => {
      const r = await askCoach(msg).catch(() => ({
        kind: "unavailable" as const,
        text: "Couldn’t send that message. Try again when you’re connected.",
      }));
      setLines((l) => [
        ...l,
        r.kind === "crisis"
          ? { role: "crisis" }
          : r.kind === "reply"
            ? { role: "assistant", content: r.text }
            : { role: "system", content: r.text },
      ]);
      if (r.kind === "unavailable") setDraft((d) => d || msg);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-1 flex-col justify-between">
      <div className="space-y-3" aria-live="polite">
        {lines.length === 0 && !readOnly && (
          <div className="space-y-3">
            {compact ? (
              <Bubble role="assistant">How’s today going?</Bubble>
            ) : (
              <div className="coach-intro">
                <Image src="/hero-breaky.webp" width={112} height={112} alt="" className="mb-2 h-28 w-auto" />
                <h2 className="text-2xl font-black">How’s today going?</h2>
              </div>
            )}
            <div className="divide-y divide-line overflow-hidden rounded-card bg-white">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setDraft(s);
                    input.current?.focus();
                  }}
                  className="flex min-h-11 w-full items-center justify-between gap-2 px-5 py-3 text-left font-bold hover:bg-sky-soft"
                >
                  {s} <ArrowUpRight size={18} className="shrink-0 text-sky-dark" />
                </button>
              ))}
            </div>
          </div>
        )}
        {lines.map((l, i) =>
          l.role === "crisis" ? (
            <CrisisCard key={i} />
          ) : l.role === "note" ? (
            <p key={i} className="flex items-center justify-center gap-1.5 text-xs font-semibold text-ink-soft">
              <Info size={12} aria-hidden="true" /> {l.content}
            </p>
          ) : l.role === "system" ? (
            <p key={i} className="rounded-2xl bg-sun-soft p-3 text-sm font-semibold text-ink">
              {l.content}
            </p>
          ) : (
            <Bubble key={i} role={l.role}>
              {l.content}
            </Bubble>
          ),
        )}
        {pending && (
          <div className="flex items-center gap-2">
            <Avatar />
            <span role="status" className="flex items-center gap-1 px-4 py-3 text-sm text-ink-soft">
              Breaky is replying…
            </span>
          </div>
        )}
        <div ref={end} className="scroll-mb-24" />
      </div>

      {!readOnly && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className={`sticky ${compact ? "bottom-2" : "bottom-[var(--nav-offset)]"} mt-4 flex items-center gap-2 rounded-full border border-muted bg-white p-1.5 pl-4 focus-within:border-sky-dark focus-within:ring-2 focus-within:ring-sky`}
        >
          <input
            ref={input}
            aria-label="Message Breaky"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={800}
            placeholder="Message Breaky…"
            className="min-w-0 flex-1 bg-transparent py-2 font-medium outline-none"
          />
          <button
            disabled={pending || !draft.trim()}
            aria-label="Send"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-sky text-ink transition disabled:opacity-40"
          >
            <ArrowUp size={20} strokeWidth={2.5} />
          </button>
        </form>
      )}
    </div>
  );
}

function Avatar() {
  return <BreakyAvatar size={32} />;
}

function Bubble({ role, children }: { role: "user" | "assistant"; children: React.ReactNode }) {
  if (role === "user") {
    return (
      <p className="ml-auto max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-md bg-sky px-4 py-2.5 text-ink">
        {children}
      </p>
    );
  }
  return (
    <div className="flex items-end gap-2">
      <Avatar />
      <p className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-bl-md bg-white px-4 py-2.5 shadow-sm">
        {children}
      </p>
    </div>
  );
}
