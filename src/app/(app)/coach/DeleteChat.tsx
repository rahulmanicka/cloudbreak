"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { deleteCoachDay } from "./actions";

export function DeleteChat({ day, label }: { day: string; label: string }) {
  const [confirm, setConfirm] = useState(false);
  return confirm ? (
    <form action={deleteCoachDay.bind(null, day)} className="flex w-full flex-wrap items-center gap-3 text-sm">
      <p className="mr-auto">Delete this conversation?</p>
      <button type="button" className="min-h-11 font-bold" onClick={() => setConfirm(false)}>
        Cancel
      </button>
      <button className="min-h-11 font-bold text-coral-dark">Delete</button>
    </form>
  ) : (
    <button
      className="grid size-11 place-items-center rounded-full text-ink-soft hover:bg-coral-soft hover:text-coral-dark"
      aria-label={`Delete ${label}`}
      onClick={() => setConfirm(true)}
    >
      <Trash2 size={18} />
    </button>
  );
}
