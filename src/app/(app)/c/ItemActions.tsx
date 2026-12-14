"use client";

import { ArrowBigUp, Ban, Flag, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { blockUser, report, upvote } from "./actions";

export function ItemActions({
  type,
  id,
  upvotes,
  voted,
  commentCount,
  href,
  author,
}: {
  type: "post" | "comment";
  id: string;
  upvotes: number;
  voted: boolean;
  commentCount?: number;
  href?: string;
  /** The author, so the viewer can block them. Omit on your own posts. */
  author?: { id: string; name: string };
}) {
  const [pending, start] = useTransition();
  const [reporting, setReporting] = useState(false);
  const [reported, setReported] = useState(false);
  const [blocking, setBlocking] = useState(false);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 [&_button]:min-h-11 [&_a]:min-h-11 text-sm font-semibold text-ink-soft">
      <button
        aria-label="Upvote"
        aria-pressed={voted}
        disabled={voted || pending}
        onClick={() => start(() => upvote(type, id))}
        className={`flex min-w-11 items-center gap-1 ${voted ? "text-sky-dark" : "hover:text-sky-dark"}`}
      >
        <ArrowBigUp size={20} fill={voted ? "currentColor" : "none"} aria-hidden="true" /> {upvotes}
      </button>
      {commentCount !== undefined && href && (
        <Link href={href} className="flex items-center gap-1 hover:text-sky-dark">
          <MessageCircle size={18} aria-hidden="true" /> {commentCount} {commentCount === 1 ? "reply" : "replies"}
        </Link>
      )}
      <span className="flex-1" />
      {blocking && author ? (
        <span className="flex basis-full flex-wrap items-center justify-end gap-1.5 rounded-xl bg-coral-soft px-2 py-1.5 text-xs">
          <span className="mr-auto font-bold text-ink">Block {author.name}? You won&apos;t see their posts.</span>
          <button
            onClick={() => start(() => blockUser(author.id))}
            className="rounded-full bg-coral-dark px-2 py-0.5 font-bold text-white"
          >
            Block
          </button>
          <button onClick={() => setBlocking(false)} className="rounded-full bg-cloud px-2 py-0.5">
            Cancel
          </button>
        </span>
      ) : reported ? (
        <span className="text-xs text-ink-soft">Reported. Thanks.</span>
      ) : reporting ? (
        <span className="flex basis-full flex-wrap items-center gap-2">
          <button onClick={() => setReporting(false)} className="px-2 text-sm text-sky-dark">
            Cancel
          </button>
          {["Personal info", "Selling", "Mean", "Worried about them"].map((r) => (
            <button
              key={r}
              disabled={pending}
              onClick={() => {
                start(async () => {
                  await report(type, id, r);
                  setReported(true);
                });
              }}
              className="rounded-full bg-cloud px-2 py-0.5 text-xs"
            >
              {r}
            </button>
          ))}
        </span>
      ) : (
        <span className="flex items-center gap-3">
          <button
            onClick={() => setReporting(true)}
            className="flex items-center gap-1 text-xs text-ink-soft hover:text-coral-dark"
            aria-label="Report"
          >
            <Flag size={14} aria-hidden="true" /> Report
          </button>
          {author && (
            <button
              onClick={() => setBlocking(true)}
              className="flex items-center gap-1 text-xs text-ink-soft hover:text-coral-dark"
              aria-label={`Block ${author.name}`}
            >
              <Ban size={14} aria-hidden="true" /> Block
            </button>
          )}
        </span>
      )}
    </div>
  );
}
