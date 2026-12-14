import { PenLine } from "lucide-react";
import Link from "next/link";
import { BOARDS } from "@/content/boards";
import { forViewer, posts, votesFor } from "@/lib/community";
import { db, type UserDoc } from "@/lib/db";
import { CommunityRules } from "./CommunityRules";
import { Composer } from "./Composer";
import { HiddenCard, PostCard } from "./PostCard";

export async function Feed({ user, board }: { user: UserDoc; board?: string }) {
  const blocked = user.blockedIds ?? [];
  const filter = {
    ...(board ? { board } : {}),
    status: { $ne: "crisis" as const },
    ...(blocked.length ? { authorId: { $nin: blocked } } : {}),
  };
  const docs = await (await posts()).find(filter).sort({ createdAt: -1 }).limit(40).toArray();
  const items = docs.map((d) => forViewer(d, user._id)).filter((v) => v !== null);
  const hasDemo = docs.some((d) => d.isDemo);
  const votes = await votesFor(
    user._id,
    docs.map((d) => d._id),
  );

  // "Together today": everyone's activity in the last 24 hours, so the community feels like a shared effort.
  const since = new Date(Date.now() - 86_400_000);
  const d = await db();
  const [checkinsToday, postsToday] = await Promise.all([
    d.collection("checkins").countDocuments({ at: { $gte: since } }),
    d.collection("posts").countDocuments({ createdAt: { $gte: since }, isDemo: { $ne: true }, status: "visible" }),
  ]);
  const current = BOARDS.find((b) => b.id === board);

  return (
    <div className="feed space-y-4">
      <div>
        <h1 className="text-3xl font-black">{current?.name ?? "Community"}</h1>
        <p className="mt-1 text-ink-soft">{current?.blurb ?? "Choose a board to share what’s on your mind."}</p>
      </div>
      <nav className="board-list" aria-label="Community boards">
        {[{ id: "", name: "All posts" }, ...BOARDS].map((b) => (
          <Link
            key={b.id}
            href={b.id ? `/c/${b.id}` : "/c"}
            aria-current={b.id === (board ?? "") ? "page" : undefined}
            className="inline-flex min-h-11 shrink-0 items-center border-b-[3px] border-transparent px-2 text-sm font-extrabold text-ink-soft hover:text-ink aria-[current=page]:border-sky-dark aria-[current=page]:text-sky-dark"
          >
            {b.name}
          </Link>
        ))}
      </nav>
      {!board && (
        <details className="board-picker">
          <summary className="flex min-h-11 items-center gap-2 rounded-control bg-sky-soft px-4 py-3 font-extrabold text-sky-dark">
            <PenLine size={18} /> Write a post
          </summary>
          <p className="pt-4 font-black">Where would you like to post?</p>
          <ul className="divide-y divide-line">
            {BOARDS.map((b) => (
              <li key={b.id}>
                <Link href={`/c/${b.id}`} className="block py-3 hover:underline">
                  <strong>{b.name}</strong>
                  <p className="text-sm text-ink-soft">{b.blurb}</p>
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
      {!board && (checkinsToday > 0 || postsToday > 0) && (
        <p className="text-sm font-bold text-ink-soft">
          Last 24 hours · {checkinsToday} {checkinsToday === 1 ? "check-in" : "check-ins"} · {postsToday} new{" "}
          {postsToday === 1 ? "post" : "posts"}
        </p>
      )}
      {board && (user.acceptedTermsAt ? <Composer board={board} /> : <CommunityRules />)}
      {hasDemo && (
        <p className="text-sm text-ink-soft">The Cloudbreak team wrote the posts marked as demo data.</p>
      )}
      <div className="posts divide-y divide-line">
        {items.length === 0 && (
          <p className="py-8 text-center text-ink-soft">
            {board ? "No posts here yet. Start a conversation above." : "Choose a board to write the first post."}
          </p>
        )}
        {items.map((v) =>
          v.kind === "shown" ? (
            <PostCard
              key={v.doc._id.toString()}
              voted={votes.has(v.doc._id.toString())}
              p={v.doc}
              viewerId={user._id.toString()}
            />
          ) : (
            <HiddenCard key={v.id} v={v} />
          ),
        )}
      </div>
    </div>
  );
}
