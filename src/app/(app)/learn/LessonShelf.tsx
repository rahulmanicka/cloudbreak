"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, ChevronRight, Search, X } from "lucide-react";
import { LessonArt } from "@/components/LessonArt";

interface Entry {
  slug: string;
  title: string;
  art: number;
  number: number;
  finished: boolean;
  questions: number;
  topics: string;
}

export function LessonShelf({ lessons, signedIn, fromCove }: { lessons: Entry[]; signedIn: boolean; fromCove: boolean }) {
  const [filter, setFilter] = useState("");
  const [searching, setSearching] = useState(false);
  const query = filter.toLowerCase().trim();
  const done = lessons.filter((lesson) => lesson.finished).length;
  const next = !searching && lessons.find((lesson) => !lesson.finished);
  const matches = lessons.filter((lesson) =>
    lesson !== next && [lesson.slug, lesson.title, lesson.topics].join(" ").toLowerCase().includes(query),
  );
  const path = (entry: Entry) => `/learn/${entry.slug}${fromCove ? "?from=cove" : ""}`;

  return (
    <div className="shelf">
      {fromCove && (
        <Link href="/cove" className="inline-flex min-h-11 items-center gap-2 font-bold text-sky-dark">
          <ArrowLeft size={18} /> The Cove
        </Link>
      )}
      <div className="flex items-center gap-3">
        <h1 className="flex-1 text-3xl font-black">Coast trail</h1>
        <button
          className="grid size-11 place-items-center rounded-full bg-cloud"
          onClick={() => { setSearching(!searching); setFilter(""); }}
          aria-label={searching ? "Close search" : "Search lessons"}
          aria-expanded={searching}
        >
          {searching ? <X size={21} /> : <Search size={21} />}
        </button>
      </div>
      {searching ? (
        <div className="mt-3 flex items-center gap-2 rounded-control border border-line px-3 focus-within:ring-2 focus-within:ring-sky-dark">
          <Search size={18} />
          <input autoFocus type="search" aria-label="Search lesson topics" value={filter}
            onChange={(e) => setFilter(e.target.value)} placeholder="Try cravings, stress or money"
            className="min-w-0 flex-1 bg-transparent py-3 outline-none" />
        </div>
      ) : signedIn ? (
        <>
          <p className="font-bold text-ink-soft">{done} of {lessons.length} lessons complete</p>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            {lessons.map((l) => <span key={l.slug} className={`h-2 flex-1 rounded-full ${l.finished ? "bg-grass" : "bg-line"}`} />)}
          </div>
        </>
      ) : (
        <p className="text-ink-soft">Practice any lesson. Log in to save progress.</p>
      )}
      {next && (
        <Link href={path(next)} className="trail-feature group">
          <LessonArt art={next.art} className="aspect-[2/1] w-full" />
          <div className="flex items-center gap-3 p-4">
            <div className="flex-1">
              <p className="mb-1 text-sm font-extrabold text-sky-dark">Up next · Lesson {next.number}</p>
              <h2 className="text-xl font-black group-hover:underline">{next.title}</h2>
            </div>
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white">
              <ArrowRight size={21} />
            </span>
          </div>
        </Link>
      )}
      <h2 className="mt-6 mb-1 text-xl font-black" aria-live="polite">
        {query ? `${matches.length} ${matches.length === 1 ? "result" : "results"}` : next ? "More lessons" : searching ? "All lessons" : "Review lessons"}
      </h2>
      {!matches.length && <p className="py-4 text-ink-soft">Try a different topic or check the spelling.</p>}
      <ol className="divide-y divide-line">
        {matches.map((l) => (
          <li key={l.slug}>
            <Link href={path(l)} className="group flex items-center gap-3 py-3">
              <LessonArt art={l.art} className="h-16 w-20 shrink-0 rounded-control" />
              <div className="flex-1">
                <p className="mb-1 text-xs font-extrabold text-ink-soft">
                  Lesson {l.number} · {l.finished ? "Review" : `${l.questions} questions`}
                </p>
                <h3 className="font-black group-hover:underline">{l.title}</h3>
              </div>
              {l.finished ? <Check className="text-grass-dark" aria-label="Completed" /> : <ChevronRight size={18} aria-hidden="true" />}
            </Link>
          </li>
        ))}
      </ol>
      {signedIn && <Link href="/school" className="mt-4 flex min-h-12 items-center justify-between font-bold text-sky-dark">School completion code <ChevronRight size={18} /></Link>}
    </div>
  );
}
