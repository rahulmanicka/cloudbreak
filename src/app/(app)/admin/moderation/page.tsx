import { DemoTag } from "@/components/ui";
import { CATEGORY_LABEL, comments, posts, timeAgo } from "@/lib/community";
import type { ObjectId } from "mongodb";
import { db, users } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { adminDecide, grantHelper, resolveUserReports } from "../../c/actions";

export default async function ModerationQueue() {
  await requireAdmin();
  const q = {
    $or: [
      { status: { $in: ["held" as const, "crisis" as const] } },
      { status: "visible" as const, reportCount: { $gt: 0 } },
    ],
  };
  const [ps, cs, adults] = await Promise.all([
    (await posts()).find(q).sort({ createdAt: -1 }).limit(50).toArray(),
    (await comments()).find(q).sort({ createdAt: -1 }).limit(50).toArray(),
    (await users()).find({ ageBracket: "18+", role: "user" }).sort({ createdAt: -1 }).limit(20).toArray(),
  ]);
  // People other users have blocked (each block files an open report). Look at their posts, remove what breaks the rules.
  const blockedAgg = await (
    await db()
  )
    .collection("reports")
    .aggregate<{ _id: ObjectId; blocks: number; last: Date }>([
      { $match: { targetType: "user", status: "open" } },
      { $group: { _id: "$targetId", blocks: { $sum: 1 }, last: { $max: "$createdAt" } } },
      { $sort: { blocks: -1, last: -1 } },
      { $limit: 30 },
    ])
    .toArray();
  const names = new Map(
    (
      await (
        await users()
      )
        .find({ _id: { $in: blockedAgg.map((b) => b._id) } })
        .project<{ _id: ObjectId; username: string }>({ username: 1 })
        .toArray()
    ).map((u) => [u._id.toString(), u.username]),
  );
  const items = [
    ...ps.map((d) => ({ type: "post" as const, d })),
    ...cs.map((d) => ({ type: "comment" as const, d })),
  ].sort((a, b) => b.d.createdAt.getTime() - a.d.createdAt.getTime());

  return (
    <div className="space-y-4 [&_button]:min-h-11">
      <h1 className="text-3xl font-black">Moderation queue</h1>
      <p className="text-sm text-ink-soft">
        Held by the pipeline, flagged as crisis, or reported by users. Crisis items are never shown publicly;
        follow your school&apos;s safety protocol for them.
      </p>
      {items.length === 0 && <p className="py-6 text-center text-ink-soft">Queue is empty.</p>}
      {items.map(({ type, d }) => {
        const id = d._id.toString();
        const m = d.moderation;
        return (
          <div
            key={id}
            className={`rounded-card p-5 ${d.status === "crisis" ? "bg-coral-soft" : "bg-white shadow-paper"}`}
          >
            <div className="flex flex-wrap items-center gap-2 text-sm font-extrabold">
              <span className="rounded-full bg-white px-2 py-0.5">{type}</span>
              <span className="rounded-full bg-white px-2 py-0.5">{d.status}</span>
              {d.reportCount > 0 && (
                <span className="rounded-full bg-sun-soft px-2 py-0.5">{d.reportCount} reports</span>
              )}
              {d.isDemo && <DemoTag />}
              <span className="text-ink-soft">
                {d.authorName} · {timeAgo(d.createdAt)}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-line font-semibold">{d.body}</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 text-sm text-ink-soft">
              <dt className="font-bold">Decision</dt>
              <dd>
                {m.decision}{" "}
                {m.categories.length > 0 && `(${m.categories.map((c) => CATEGORY_LABEL[c]).join(", ")})`}
              </dd>
              <dt className="font-bold">Rules</dt>
              <dd>{m.ruleHits.join(", ") || "none"}</dd>
              <dt className="font-bold">AI</dt>
              <dd>
                {m.classifier
                  ? `${m.classifier.model}: ${m.classifier.label} @ ${m.classifier.confidence}`
                  : "skipped"}
              </dd>
              <dt className="font-bold">Latency</dt>
              <dd>{m.latencyMs} ms</dd>
            </dl>
            <div className="mt-3 flex gap-2">
              {d.status === "crisis" ? (
                // Crisis posts are never published, even by a moderator. Handling = follow up offline, then close.
                <form action={adminDecide.bind(null, type, id, "remove")}>
                  <button className="btn-3d rounded-xl bg-coral-dark px-3 py-1 text-sm font-black text-white">
                    Mark handled (stays private)
                  </button>
                </form>
              ) : (
                <>
                  <form action={adminDecide.bind(null, type, id, "approve")}>
                    <button className="btn-3d rounded-xl bg-grass-dark px-3 py-1 text-sm font-black text-white">
                      Approve
                    </button>
                  </form>
                  <form action={adminDecide.bind(null, type, id, "remove")}>
                    <button className="btn-3d rounded-xl bg-coral-dark px-3 py-1 text-sm font-black text-white">
                      Remove
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        );
      })}

      <h2 className="pt-4 text-xl font-black">Blocked by users</h2>
      <p className="text-sm text-ink-soft">
        Each block files a report here. Check that person&apos;s posts and replies, remove anything that breaks the
        rules, then mark it reviewed.
      </p>
      {blockedAgg.length === 0 && <p className="text-sm text-ink-soft">Nobody has been blocked.</p>}
      {blockedAgg.map((b) => (
        <form
          key={b._id.toString()}
          action={resolveUserReports.bind(null, b._id.toString())}
          className="flex items-center justify-between flex-wrap gap-2 rounded-control bg-white p-3"
        >
          <span>
            <span className="font-bold">{names.get(b._id.toString()) ?? "Deleted account"}</span>
            <span className="text-sm text-ink-soft">
              {" "}
              · blocked by {b.blocks} {b.blocks === 1 ? "person" : "people"} · {timeAgo(b.last)}
            </span>
          </span>
          <button className="rounded-lg bg-white px-3 py-1 text-sm font-black text-sky-dark ring-1 ring-line">
            Mark reviewed
          </button>
        </form>
      ))}

      <h2 className="pt-4 text-xl font-black">Grant helper badge</h2>
      <p className="text-sm text-ink-soft">
        Only for adults (18+) whose age and identity you verified outside the app. The badge means &quot;trusted
        adult,&quot; not &quot;counselor.&quot;
      </p>
      {adults.length === 0 && <p className="text-sm text-ink-soft">No 18+ accounts waiting.</p>}
      {adults.map((u) => (
        <form
          key={u._id.toString()}
          action={grantHelper.bind(null, u._id.toString())}
          className="flex items-center justify-between flex-wrap gap-2 rounded-control bg-white p-3"
        >
          <span className="font-bold">{u.username}</span>
          <button className="rounded-lg bg-grass-dark px-3 py-1 text-sm font-black text-white">Make helper</button>
        </form>
      ))}
    </div>
  );
}
