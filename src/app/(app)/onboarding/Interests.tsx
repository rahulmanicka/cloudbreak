"use client";

import { useState } from "react";
import { INTERESTS } from "@/content/interests";

export function Interests({ initial }: { initial: string[] }) {
  const [chosen, setChosen] = useState(initial);
  return (
    <fieldset>
      <legend className="font-bold">What matters to you?</legend>
      <p className="mb-3 text-sm text-ink-soft" aria-live="polite">
        Pick up to five to personalize your AI coach. Optional · {chosen.length}/5
      </p>
      <div className="flex flex-wrap gap-2">
        {Object.entries(INTERESTS).map(([key, interest]) => {
          const selected = chosen.includes(key);
          return (
            <label
              key={key}
              className="flex min-h-11 cursor-pointer items-center rounded-full border border-line bg-white px-4 text-sm font-bold has-checked:border-sky-dark has-checked:bg-sky-soft has-disabled:cursor-default has-disabled:opacity-50"
            >
              <input
                className="sr-only"
                type="checkbox"
                name="interests"
                value={key}
                checked={selected}
                disabled={!selected && chosen.length >= 5}
                onChange={() => setChosen(selected ? chosen.filter((k) => k !== key) : [...chosen, key])}
              />
              {interest.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
