import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { COMMUNITY_RULES } from "@/content/legal";
import { acceptCommunityRules } from "./actions";

/** Shown instead of the composer until the user agrees (accounts made before the Terms existed). */
export function CommunityRules() {
  return (
    <form action={acceptCommunityRules} className="card space-y-3 p-4">
      <p className="flex items-center gap-2 text-lg font-black">
        <ShieldCheck size={22} className="text-grass-dark" aria-hidden="true" /> Community rules
      </p>
      <ul className="space-y-2">
        {COMMUNITY_RULES.map((r) => (
          <li key={r.title} className="text-sm">
            <span className="font-black">{r.title}.</span> <span className="text-ink-soft">{r.body}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-soft">
        Agreeing means you accept the{" "}
        <Link href="/terms" className="font-bold text-sky-dark">
          Terms
        </Link>
        . Break the rules and your posts or account get removed.
      </p>
      <button className="btn-pop w-full rounded-2xl bg-ink py-3 font-black text-white">I agree</button>
    </form>
  );
}
