import Link from "next/link";
import { CONTACT_EMAIL, LAST_UPDATED } from "@/content/legal";

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro?: React.ReactNode;
  sections: { title: string; body: string[] }[];
}) {
  return (
    <div className="card space-y-7 p-5 sm:p-8">
      <section>
        <h1 className="text-3xl font-black">{title}</h1>
        <p className="text-sm text-ink-soft">Last updated {LAST_UPDATED}</p>
        {intro && <div className="mt-4 leading-relaxed text-ink-soft">{intro}</div>}
      </section>
      {sections.map((s) => (
        <section key={s.title} className="space-y-2">
          <h2 className="text-xl font-black">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p.slice(0, 40)} className="leading-relaxed text-ink">
              {p}
            </p>
          ))}
        </section>
      ))}
      <ContactLine />
      <p className="flex flex-wrap gap-4 text-sm font-bold text-sky-dark">
        <Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/help">Get real help</Link>
      </p>
    </div>
  );
}

export function ContactLine() {
  return (
    <p className="border-t border-line pt-5 text-sm text-ink-soft">
      Questions, a problem with the app, or something in Community that needs a look? Email{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className="font-bold text-sky-dark">
        {CONTACT_EMAIL}
      </a>
      .
    </p>
  );
}
