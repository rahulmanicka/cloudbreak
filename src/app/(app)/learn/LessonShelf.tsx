"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Search, X } from "lucide-react";

interface Entry {
  slug: string;
  title: string;
  number: number;
  finished: boolean;
  questions: number;
  topics: string;
}

export function LessonShelf({ lessons, signedIn }: { lessons: Entry[]; signedIn: boolean }) {
  const [filter, setFilter] = useState("");
  const query = filter.toLowerCase().trim();
  const done = lessons.filter((lesson) => lesson.finished).length;
  const next = !query && lessons.find((lesson) => !lesson.finished);
  const matches = lessons.filter((lesson) =>
    lesson !== next && [lesson.slug, lesson.title, lesson.topics].join(" ").toLowerCase().includes(query),
  );

  return (
    <div className="shelf space-y-5">
      <header>
        <h1 className="text-3xl font-black">Learn</h1>
        {signedIn ? (
          <>
            <p className="mt-1 font-bold text-ink-soft">{done} of {lessons.length} lessons complete</p>
            <progress className="lesson-progress mt-3" value={done} max={lessons.length} aria-label="Completed lessons" />
          </>
        ) : (
          <p className="mt-1 text-ink-soft">Try any lesson. Log in to save progress and earn XP.</p>
        )}
      </header>
      <div className="flex items-center gap-3 rounded-control border border-line bg-white px-4 focus-within:ring-2 focus-within:ring-sky-dark">
        <Search size={20} className="shrink-0 text-ink-soft" />
        <input
          aria-label="Search lessons" type="text" value={filter} onChange={(e) => setFilter(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-3 outline-none" placeholder="Search lessons"
        />
        {filter && (
          <button onClick={() => setFilter("")} aria-label="Clear search" className="grid size-11 place-items-center"><X size={18} /></button>
        )}
      </div>
      {next && (
        <Link href={`/learn/${next.slug}`} className="lesson-feature group">
          <div className="relative flex-1">
            <p className="text-sm font-extrabold">Up next · Lesson {next.number}</p>
            <h2 className="my-2 text-2xl font-black leading-tight">{next.title}</h2>
            <span className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-4 text-sm font-extrabold text-white group-hover:bg-sky-dark">
              Start lesson <ArrowRight size={16} />
            </span>
          </div>
          <Image src={`/lessons/${next.slug}.webp`} width={320} height={320} alt="" priority className="w-1/3 max-w-44 object-contain mix-blend-multiply" />
        </Link>
      )}
      <div>
        <h2 className="mb-3 text-xl font-black" aria-live="polite">
          {query ? `${matches.length} ${matches.length === 1 ? "result" : "results"}` : next ? "More lessons" : "Review lessons"}
        </h2>
        {!matches.length && <p className="text-ink-soft">Try “cravings”, “stress” or “money”.</p>}
        <ol className="card divide-y divide-line overflow-hidden">
          {matches.map(({ slug, title, number, finished, questions }) => (
            <li key={slug}>
              <Link href={`/learn/${slug}`} className="flex items-center gap-3 px-4 py-3 hover:bg-sky-soft focus-visible:outline-offset-[-4px]">
                <Image src={`/lessons/${slug}.webp`} width={144} height={144} alt="" className="size-16 object-contain mix-blend-multiply" />
                <div className="flex-1">
                  <h3 className="text-lg font-black">{title}</h3>
                  <p className="mt-1 text-sm font-bold text-ink-soft">
                    Lesson {number} · {finished ? "Review" : `${questions} questions`}
                  </p>
                </div>
                {finished ? <Check className="text-grass-dark" aria-label="Completed" /> : <ChevronRight className="text-ink-soft" aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
