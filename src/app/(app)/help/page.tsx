import { ArrowUpRight, MessageSquare, Phone } from "lucide-react";
import Link from "next/link";
import { ContactLine } from "@/components/LegalPage";
import { AB2711, CRISIS_RESOURCES, QUIT_RESOURCES, SCHOOL_RESOURCES, type Resource } from "@/content/resources";

function ResourceRow({ r }: { r: Resource }) {
  const Icon = r.href.startsWith("tel:") ? Phone : r.href.startsWith("sms:") ? MessageSquare : ArrowUpRight;
  return (
    <a
      href={r.href}
      target={r.href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
      className={`group flex items-center justify-between gap-4 p-5 ${r.urgent ? "bg-coral-soft" : "hover:bg-cloud"}`}
    >
      <div>
        <p className="font-extrabold">{r.name}</p>
        <p className="mt-1 text-sm text-ink-soft">{r.what}</p>
        <p className={`mt-2 font-black group-hover:underline ${r.urgent ? "text-ink" : "text-sky-dark"}`}>
          {r.action}
        </p>
      </div>
      <Icon className={`shrink-0 ${r.urgent ? "text-coral-dark" : "text-sky-dark"}`} aria-hidden="true" />
    </a>
  );
}

function Resources({ rows }: { rows: Resource[] }) {
  return (
    <div className="card divide-y divide-ink/10 overflow-hidden [&_a]:focus-visible:outline-offset-[-4px]">
      {rows.map((r) => (
        <ResourceRow key={r.name} r={r} />
      ))}
    </div>
  );
}

export default function HelpPage() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-black">Get real help</h1>
        <p className="text-ink-soft">
          Cloudbreak is peer support, not a counselor. These are run by trained adults, and they&apos;re free.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-black text-coral-dark">If you&apos;re not safe right now</h2>
        <Resources rows={CRISIS_RESOURCES} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-black">Free help quitting nicotine</h2>
        <Resources rows={QUIT_RESOURCES} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-black">For parents &amp; schools</h2>
        <p className="text-sm text-ink-soft">
          Research-backed programs that give students support instead of only punishment.
        </p>
        <Resources rows={SCHOOL_RESOURCES} />
      </section>

      <section id="ab2711" className="rounded-card bg-grass-soft p-5">
        <h2 className="mt-1 text-2xl font-black">Asking for help at school in California</h2>
        <p className="mt-2">
          In California, if you tell your school you&apos;ve been using a tobacco product{" "}
          <em>because you want help</em>, you can&apos;t be suspended just for telling them. This applies to public
          and charter schools.
        </p>
        <blockquote className="mt-3 text-sm font-semibold italic">“{AB2711.quote}”</blockquote>
        <p className="mt-2 text-sm text-ink-soft">
          {AB2711.citation}, added by {AB2711.bill}.{" "}
          <a href={AB2711.href} target="_blank" rel="noreferrer" className="font-bold text-sky-dark underline">
            Read the law
          </a>
        </p>
        <p className="mt-3 text-sm text-ink-soft">
          Does it cover vapes? California&apos;s Education Code (§48901(d)) defines &quot;tobacco product&quot;
          using Business &amp; Professions Code §22950.5(d), which includes electronic cigarettes. What it covers:
          telling them, voluntarily, to get help. It doesn&apos;t cover being caught. This is general information,
          not legal advice.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-black">Contact Cloudbreak</h2>
        <ContactLine />
        <p className="flex gap-4 text-sm font-bold text-sky-dark">
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
        </p>
      </section>
    </div>
  );
}
