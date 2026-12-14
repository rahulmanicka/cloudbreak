import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { ButtonLink, Card } from "@/components/ui";
import { LessonArt } from "@/components/LessonArt";
import { LESSONS } from "@/content/lessons";
import { requireUser } from "@/lib/session";
import { completedBy, invites, staff } from "@/lib/school";
import { Disconnect, Issue, Join } from "./Controls";

export default async function School() {
  const user = await requireUser();
  const col = await invites();
  const expires = { $gt: new Date() };
  const back = <Link href="/me" className="flex min-h-11 items-center gap-2 font-bold text-sky-dark"><ArrowLeft size={18} /> Profile</Link>;

  if (staff(user)) {
    const rows = await col.find({ issuer: user._id, office: user.schoolOffice, expires }).sort({ expires: -1 }).toArray();
    const count = await completedBy(rows.flatMap(r => r.student ? [r.student] : []));
    return <div className="space-y-4">
      {back}
      <h1 className="text-3xl font-black">{user.schoolOffice}</h1>
      <p>Coast trail · {LESSONS.length} lessons. Each code lasts 30 days. Students can disconnect at any time.</p>
      <Issue />
      <h2 className="text-xl font-black">Your codes</h2>
      {!rows.length && <p>No active codes.</p>}
      <ul className="divide-y divide-line">
        {rows.map(row => <li key={row.ref} className="py-3">
          <div className="flex flex-wrap justify-between gap-2 font-black">
            <span>{row.ref}</span>
            {!row.student ? "Waiting" : count(row.student) === LESSONS.length ? <span className="text-grass-dark">Complete</span> : "Connected"}
          </div>
          <p className="text-sm text-ink-soft">Expires {row.expires.toISOString().slice(0, 10)} UTC</p>
          <Disconnect codeRef={row.ref} staff />
        </li>)}
      </ul>
      <p className="text-sm text-ink-soft">Completion means all quizzes were submitted, including earlier work. Cloudbreak doesn’t verify identity, track attendance or decide discipline.</p>
    </div>;
  }

  const linked = await col.findOne({ student: user._id, expires });
  const done = (await completedBy([user._id]))(user._id);
  return <div className="space-y-4">
    {back}
    <h1 className="text-3xl font-black">School completion</h1>
    <p>Your school decides what counts. You can do the whole course without connecting.</p>
    <Link href="/learn" className="flex items-center gap-4 rounded-control bg-sky-soft p-3">
      <LessonArt art={0} className="h-16 w-20 shrink-0 rounded-control" />
      <div className="flex-1">
        <h2 className="text-lg font-black">Coast trail</h2>
        <p className="text-sm font-bold">{done} of {LESSONS.length} lessons complete</p>
        <div className="mt-2 flex gap-1" aria-hidden>{LESSONS.map((l, i) => <span key={l.slug} className={`h-2 flex-1 rounded-full ${i < done ? "bg-grass" : "bg-white"}`} />)}</div>
      </div>
    </Link>
    <Card>
      {linked ? <div className="space-y-3">
        <h2 className="text-xl font-black">{linked.office}</h2>
        <p>Reference <strong>{linked.ref}</strong></p>
        <p>Your school sees <strong>{done === LESSONS.length ? "Complete" : "Connected"}</strong> until {linked.expires.toISOString().slice(0, 10)} UTC or until you disconnect.</p>
        <ButtonLink href="/learn">{done === LESSONS.length ? "Review lessons" : "Continue course"}</ButtonLink>
        <Disconnect codeRef={linked.ref} />
      </div> : <Join />}
    </Card>
    <div className="flex gap-3 text-sm text-ink-soft">
      <LockKeyhole className="shrink-0" size={18} />
      <p>Only the staff account that issued the code can check your status. Your username, answers, scores, check-ins, photos, activities and chats stay private from school staff.</p>
    </div>
  </div>;
}
