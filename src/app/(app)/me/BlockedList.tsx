"use client";

import { useTransition } from "react";
import { unblockUser } from "../c/actions";

export function BlockedList({ people }: { people: { id: string; name: string }[] }) {
  const [pending, start] = useTransition();
  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-ink-soft">Blocked people</p>
      {people.length === 0 ? (
        <p className="rounded-2xl bg-cloud p-3 text-sm text-ink-soft">
          Nobody. If someone bothers you in Community, tap Block on their post.
        </p>
      ) : (
        <ul className="space-y-2">
          {people.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-2xl bg-cloud p-3">
              <span className="font-bold">{p.name}</span>
              <button
                disabled={pending}
                onClick={() => start(() => unblockUser(p.id))}
                className="rounded-full bg-white px-3 py-1 text-sm font-bold text-sky-dark ring-1 ring-line disabled:opacity-50"
              >
                Unblock
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
