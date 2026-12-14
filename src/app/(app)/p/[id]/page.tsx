import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { DemoTag } from "@/components/ui";
import { boardById } from "@/content/boards";
import { comments, forViewer, posts, timeAgo, votesFor } from "@/lib/community";
import { requireUser } from "@/lib/session";
import { CommunityRules } from "../../c/CommunityRules";
import { Composer } from "../../c/Composer";
import { ItemActions } from "../../c/ItemActions";
import { HiddenCard, PostCard, RoleBadge } from "../../c/PostCard";

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  if (!ObjectId.isValid(id)) notFound();
  const post = await (await posts()).findOne({ _id: new ObjectId(id), status: "visible" });
  if (!post) notFound();
  const board = boardById(post.board);
  const blocked = user.blockedIds ?? [];
  const viewerId = user._id.toString();
  if (blocked.some((b) => b.equals(post.authorId))) {
    return (
      <div className="space-y-4">
        <Link
          href={`/c/${post.board}`}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-sky-dark"
        >
          <ArrowLeft size={18} /> {board?.name ?? "Back"}
        </Link>
        <p className="rounded-2xl bg-cloud p-4 text-center font-semibold text-ink-soft">
          You blocked this person. You can unblock them in your profile settings.
        </p>
      </div>
    );
  }

  const cs = (
    await (
      await comments()
    )
      .find({
        postId: post._id,
        status: { $ne: "crisis" },
        ...(blocked.length ? { authorId: { $nin: blocked } } : {}),
      })
      .sort({ createdAt: 1 })
      .toArray()
  )
    .map((c) => forViewer(c, user._id))
    .filter((v) => v !== null);

  const votes = await votesFor(user._id, [
    post._id,
    ...cs.flatMap((c) => (c.kind === "shown" ? [c.doc._id] : [])),
  ]);
  return (
    <div className="space-y-4">
      <h1 className="sr-only">Conversation in {board?.name}</h1>
      <Link
        href={`/c/${post.board}`}
        className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-sky-dark"
      >
        <ArrowLeft size={18} /> {board?.name ?? "Back"}
      </Link>
      <PostCard voted={votes.has(id)} p={post} link={false} viewerId={viewerId} />
      <h2 className="text-xl font-black">Replies</h2>
      <div className="divide-y divide-line">
        {cs.length === 0 && <p className="text-sm text-ink-soft">No replies yet.</p>}
        {cs.map((v) =>
          v.kind === "shown" ? (
            <div key={v.doc._id.toString()} className="py-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-black">{v.doc.authorName}</span>
                <RoleBadge role={v.doc.authorRole} />
                <span className="text-xs text-ink-soft">{timeAgo(v.doc.createdAt)}</span>
                {v.doc.isDemo && <DemoTag />}
              </div>
              <p className="mt-1 whitespace-pre-line">{v.doc.body}</p>
              <ItemActions
                type="comment"
                voted={votes.has(v.doc._id.toString())}
                id={v.doc._id.toString()}
                upvotes={v.doc.upvotes}
                author={
                  v.doc.authorId.toString() !== viewerId
                    ? { id: v.doc.authorId.toString(), name: v.doc.authorName }
                    : undefined
                }
              />
            </div>
          ) : (
            <HiddenCard key={v.id} v={v} />
          ),
        )}
      </div>
      {user.acceptedTermsAt ? <Composer postId={id} /> : <CommunityRules />}
    </div>
  );
}
