"use client";

import { Check, Phone } from "lucide-react";
import { useState } from "react";
import { CravingTimer } from "@/components/CravingTimer";
import { Icon3D } from "@/components/BreakyAvatar";
import { ButtonLink } from "@/components/ui";

// Coping steps paraphrased from Smokefree Teen, "Deal With Vape Cravings" (NCI).
const STEPS = [
  { icon: "lungs", title: "Breathe in 4… out 6", body: "Slow, steady breaths help your body calm down." },
  {
    icon: "water",
    title: "Drink cold water",
    body: "It can help interrupt the craving and reset your mind.",
    checkable: true,
  },
  { icon: "chat", title: "Text a friend", body: "Reach out to someone you trust. You're not alone." },
];

export default function SosPage() {
  const [drank, setDrank] = useState(false);

  return (
    <div className="workspace space-y-5 md:space-y-0">
      <section className="breathing-scene px-4 pt-6 text-center">
        <h1 className="text-3xl font-black">Craving SOS</h1>
        <p className="mt-1 text-ink-soft">Take five minutes to breathe with Breaky.</p>
        <CravingTimer />
      </section>
      <div className="space-y-4">
        <a
          href="tel:988"
          className="btn-3d flex items-center justify-center gap-3 rounded-control bg-coral-dark p-4 text-white"
        >
          <Phone size={22} aria-hidden="true" />
          <span className="font-extrabold">Talk to someone now · 988</span>
        </a>
        <ButtonLink href="/play" tone="sun">Play a game or take an off-screen break</ButtonLink>
        <ul className="card divide-y divide-line px-4">
          {STEPS.map((s) =>
            "checkable" in s ? (
              <li key={s.title}>
                <button
                  onClick={() => setDrank((v) => !v)}
                  aria-pressed={drank}
                  aria-label={drank ? "Drank cold water, checked" : "Check off: drink cold water"}
                  className="flex w-full items-center gap-3 py-3 text-left"
                >
                  <Icon3D name={s.icon} size={48} />
                  <div className="flex-1">
                    <p className="font-black">{drank ? "Done, nice" : s.title}</p>
                    <p className="text-sm text-ink-soft">
                      {drank ? "Cold water helps reset. Keep riding it out." : s.body}
                    </p>
                  </div>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      drank ? "border-grass bg-grass text-white" : "border-muted text-transparent"
                    }`}
                    aria-hidden="true"
                  >
                    <Check size={18} strokeWidth={3.5} />
                  </span>
                </button>
              </li>
            ) : (
              <li key={s.title} className="flex items-center gap-3 py-3">
                <Icon3D name={s.icon} size={52} />
                <div className="flex-1">
                  <p className="font-black">{s.title}</p>
                  <p className="text-sm text-ink-soft">{s.body}</p>
                </div>
              </li>
            ),
          )}
        </ul>

        <p className="pb-4 text-xs text-ink-soft">
          Tips adapted from{" "}
          <a
            className="underline"
            href="https://teen.smokefree.gov/quit-vaping/deal-with-vape-cravings"
            target="_blank"
            rel="noreferrer"
          >
            Smokefree Teen (National Cancer Institute)
          </a>
          .
        </p>
      </div>
    </div>
  );
}
