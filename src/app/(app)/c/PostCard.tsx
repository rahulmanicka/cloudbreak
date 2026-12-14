import { Avatar } from "@/components/Avatar";
import Link from "next/link";
import { BadgeCheck, ShieldAlert } from "lucide-react";
import type { WithId } from "mongodb";
import { DemoTag } from "@/components/ui";
import { CATEGORY_LABEL, timeAgo, type PostDoc, type Visible } from "@/lib/community";
import { ItemActions } from "./ItemActions";
import { boardById } from "@/content/boards";

export function HiddenCard({ v }: { v: Extract<Visible<unknown>, { kind: "hidden" }> }) {
  const what = v.categories.map((c) => CATEGORY_LABEL[c]).join(", ") || "needs review";
  return (
    <div className="flex items-start gap-3 p-4 text-ink-soft">
      <ShieldAlert size={24} className="shrink-0 text-muted" aria-hidden="true" />
      <div>
        {v.isDemo && <DemoTag />}
        <p className="font-black">{v.status === "held" ? "Waiting for a moderator" : "Hidden by moderation"}</p>
        <p className="text-sm">
          Reason: {what}
          {v.mine ? " · this was your post" : ""}
        </p>
      </div>
    </div>
  );
}

export function RoleBadge({ role }: { role: string }) {
  if (role === "helper")
    return (
      <span
        title="Verified adult (18+) helper"
        className="rounded-full bg-grass-soft px-2 py-0.5 text-xs font-extrabold text-grass-dark"
      >
        <BadgeCheck size={12} className="mr-0.5 inline" aria-hidden="true" />
        Helper 18+
      </span>
    );
  if (role === "admin")
    return <span className="rounded-full bg-sky-soft px-2 py-0.5 text-xs font-extrabold text-sky-dark">Mod</span>;
  return null;
}

export function PostCard({
  p,
  link = true,
  viewerId,
  voted,
}: {
  voted: boolean;
  p: WithId<PostDoc>;
  link?: boolean;
  viewerId?: string;
}) {
  const id = p._id.toString();
  const authorId = p.authorId.toString();
  const author = viewerId && authorId !== viewerId ? { id: authorId, name: p.authorName } : undefined;
  const body = <p className="mt-3 whitespace-pre-line leading-relaxed text-ink">{p.body}</p>;
  return (
    <article className={`px-4 pt-5 pb-2 sm:px-5 ${link ? "" : "card"}`}>
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Avatar name={p.authorName} size={36} />
          <div className="mr-auto leading-tight">
            <p className="flex flex-wrap items-center gap-1.5 font-black">
              {p.authorName} <RoleBadge role={p.authorRole} />
            </p>
            <p className="text-xs text-ink-soft">
              {boardById(p.board)?.name} · {timeAgo(p.createdAt)}
            </p>
          </div>
          {p.isDemo && <DemoTag />}
        </header>
        {link ? <Link href={`/p/${id}`}>{body}</Link> : body}
        <ItemActions
          voted={voted}
          upvotes={p.upvotes}
          type="post"
          id={id}
          commentCount={link ? p.commentCount : undefined}
          href={`/p/${id}`}
          author={author}
        />
      </div>
    </article>
  );
}
