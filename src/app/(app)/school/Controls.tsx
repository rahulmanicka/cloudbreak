"use client";

import { useActionState, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, RefreshCw } from "lucide-react";
import { Button, Field } from "@/components/ui";
import { closeCode, connect, issue, preview, type Result } from "./actions";

export function Join() {
  const [result, lookup, finding] = useActionState(preview, {});
  const [joined, share, pending] = useActionState(connect, {});
  const [editing, edit] = useState(true);
  if (!editing && !finding && result.school) return (
    <form action={share} className="space-y-4">
      <input type="hidden" name="code" value={result.code} />
      <input type="hidden" name="ref" value={result.ref} />
      <h2 className="text-xl font-black">{result.school}</h2>
      <p className="text-sm font-bold text-ink-soft">Reference {result.ref}<br />Expires {result.until} UTC</p>
      <p>The person who gave you the code may know who you are. They can see whether you connect and whether you finished the course. Earlier lessons count.</p>
      <label className="flex items-start gap-3 font-bold">
        <input name="agree" type="checkbox" required className="mt-1 size-5 shrink-0 accent-sky-dark" />
        Share my completion status with this school until I disconnect or the code expires.
      </label>
      {joined.error && <p role="alert">{joined.error}</p>}
      <Button disabled={pending}>Connect school</Button>
      <Button type="button" tone="ghost" disabled={pending} onClick={() => edit(true)}>Cancel</Button>
    </form>
  );
  return (
    <form action={lookup} onSubmit={() => edit(false)} className="space-y-3">
      <Field label="One-time school code" name="code" autoComplete="off" autoCapitalize="characters" required maxLength={32} placeholder="XXXX-XXXX-XXXX-XXXX" />
      {result.error && <p role="alert" className="text-coral-dark">{result.error}</p>}
      <Button disabled={finding}>{finding ? "Checking…" : "Review school"} <ArrowRight size={18} /></Button>
      <p className="text-sm text-ink-soft">You’ll see the school name before you choose to share.</p>
    </form>
  );
}

export function Issue() {
  const router = useRouter();
  const [result, setResult] = useState<Result>({});
  const [pending, run] = useTransition();
  return <div className="space-y-3">
    {result.code ? <div className="space-y-3 rounded-control bg-sky-soft p-4" role="status">
      <p className="text-sm font-bold">Reference {result.ref}</p>
      <p className="select-all text-xl font-black tracking-wide">{result.code}</p>
      <p className="text-sm">Give this code privately to one student. It appears here once. Keep your reference separate from Cloudbreak.</p>
      <Button tone="ghost" onClick={() => setResult({})}>Hide code</Button>
    </div> : <Button disabled={pending} onClick={() => run(async () => {
      try { setResult(await issue()); } catch { setResult({ error: "Couldn’t issue a code. Refresh and try again." }); }
    })}>Issue one code</Button>}
    {result.error && <p role="alert">{result.error}</p>}
    <button disabled={pending} onClick={() => run(() => router.refresh())} className="flex min-h-11 items-center gap-2 font-black text-sky-dark">
      <RefreshCw size={16} /> Refresh status
    </button>
  </div>;
}

export function Disconnect({ codeRef, staff = false }: { codeRef: string; staff?: boolean }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, run] = useTransition();
  const [failed, setFailed] = useState(false);
  if (!confirm) return <button className="min-h-11 font-bold text-sky-dark" onClick={() => setConfirm(true)}>{staff ? "Close code" : "Disconnect school"}</button>;
  return <div className="my-3 space-y-2">
    <p className="text-sm">Remove the code and stop sharing? Lesson progress stays saved.</p>
    {failed && <p role="alert">Please try again.</p>}
    <Button tone="coral" disabled={pending} onClick={() => run(async () => {
      try { await closeCode(codeRef); } catch { setFailed(true); }
    })}>Stop sharing</Button>
    <Button tone="ghost" disabled={pending} onClick={() => setConfirm(false)}>Cancel</Button>
  </div>;
}
