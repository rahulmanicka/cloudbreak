"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, X } from "lucide-react";
import { Breaky } from "@/components/BreakyAvatar";
import { HelpPill } from "@/components/HelpPill";
import { LessonArt } from "@/components/LessonArt";
import { Button, ButtonLink } from "@/components/ui";
import { haptic } from "@/lib/native";
import type { Lesson } from "@/content/lessons";
import { completeLesson, type CompleteResult } from "../actions";
import { BrainLoop } from "./BrainLoop";
import { Practice } from "./Practice";

interface Props {
  lesson: Lesson;
  number: number;
  practice: boolean;
  fromCove: boolean;
  nextLesson: { slug: string; title: string } | null;
}

function Sources({ lesson }: { lesson: Lesson }) {
  return (
    <details className="lesson-sources">
      <summary className="trail-link">Lesson sources <ChevronDown size={16} /></summary>
      <ul className="divide-y divide-line">
        {lesson.citations.map((c) => (
          <li key={c.url} className="py-2 text-sm">
            <a href={c.url} target="_blank" rel="noreferrer" className="font-bold text-sky-dark underline">{c.title}</a>
            <p className="text-ink-soft">{c.org}</p>
          </li>
        ))}
      </ul>
    </details>
  );
}

const QUIZ_START = 3;

export function LessonPlayer({ lesson, number, practice, fromCove, nextLesson }: Props) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [pending, start] = useTransition();
  const [failed, setFailed] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const suffix = fromCove ? "?from=cove" : "";
  const library = "/learn" + suffix;
  const total = QUIZ_START + lesson.quiz.length;
  const done = step === total;
  const q = lesson.quiz[step - QUIZ_START];
  const correct = q && picked === q.answer;
  const score = answers.filter((a, i) => lesson.quiz[i].answer === a).length;
  const section = step === 0 ? "Story" : step === 1 ? "What to know" : step === 2 ? "Try it" :
    done ? "Complete" : `Question ${step - QUIZ_START + 1} of ${lesson.quiz.length}`;

  useEffect(() => {
    document.querySelector(".device-screen")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (checked) feedback.current?.scrollIntoView({ block: "center" });
  }, [checked]);

  function save(all: number[]) {
    if (practice) {
      haptic("success");
      return;
    }
    setFailed(false);
    start(async () => {
      try {
        setResult(await completeLesson(lesson.slug, all));
        haptic("success");
      } catch {
        setFailed(true);
      }
    });
  }

  function advance() {
    if (q) {
      if (picked === null) return;
      if (!checked) {
        setChecked(true);
        haptic(correct ? "success" : "tap");
        return;
      }
      const all = [...answers, picked];
      setAnswers(all);
      setPicked(null);
      setChecked(false);
      if (step + 1 === total) save(all);
    }
    setStep(step + 1);
  }

  function previous() {
    if (step > QUIZ_START) {
      setPicked(answers[answers.length - 1]);
      setAnswers(answers.slice(0, -1));
    } else setPicked(null);
    setChecked(false);
    setStep(step - 1);
  }

  return (
    <article className="lesson-player">
      <header className="lesson-bar">
        <Link href={library} className="grid size-11 place-items-center" aria-label="Close lesson"><X size={21} /></Link>
        <div className="flex-1">
          <div className="mb-1 flex justify-between gap-2 text-xs font-extrabold">
            <span>Lesson {number}</span><span>{section}</span>
          </div>
          <progress value={done ? total : step + (checked ? 1 : 0)} max={total} className="lesson-progress" aria-label="Lesson progress" />
        </div>
        <HelpPill />
      </header>

      <h1 tabIndex={-1} ref={title} className="sr-only">{lesson.title} · {section}</h1>
      <div className="lesson-body">
        {step === 0 && (
          <>
            <LessonArt className="trail-cover" art={lesson.art} />
            <div className="mt-5">
              <h2 className="text-3xl font-black">{lesson.title}</h2>
              <h3 className="mt-5 text-xl font-black">{lesson.cards[0].title}</h3>
              <p className="mt-2 text-lg leading-relaxed">{lesson.cards[0].body}</p>
              <Sources lesson={lesson} />
            </div>
          </>
        )}
        {step === 1 && (
          <>
            {lesson.activity === "loop" ? <BrainLoop /> : <Breaky pose="think" size={84} className="mb-4" />}
            {lesson.cards.slice(1).map((card) => (
              <section key={card.title} className="mb-5">
                <h2 className="text-xl font-black">{card.title}</h2>
                <p className="mt-2 text-lg leading-relaxed">{card.body}</p>
              </section>
            ))}
            <Sources lesson={lesson} />
          </>
        )}
        {step === 2 && <Practice art={lesson.art} kind={lesson.activity} />}
        {q && (
          <>
            <Breaky size={94} pose={checked ? correct ? "proud" : "hug" : "think"} className="mb-4" />
            <h2 className="text-2xl font-black leading-tight">{q.q}</h2>
            <div className="my-5 space-y-2">
              {q.options.map((option, i) => (
                <button key={option} className="trail-choice" aria-pressed={picked === i}
                  data-state={checked ? i === q.answer ? "correct" : i === picked ? "incorrect" : undefined : undefined}
                  disabled={checked} onClick={() => { haptic("tap"); setPicked(i); }}>
                  <span className="choice-key">
                    {checked && i === q.answer ? <Check size={18} /> : checked && i === picked ? <X size={18} /> : String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              ))}
            </div>
            {checked && (
              <div ref={feedback} role="status" className={`rounded-control p-4 ${correct ? "bg-grass-soft" : "bg-sun-soft"}`}>
                <p className="font-black">{correct ? "That’s right." : `Answer · ${q.options[q.answer]}`}</p>
                <p className="mt-1">{q.explain}</p>
              </div>
            )}
          </>
        )}
        {done && (
          <>
            <div className="py-3 text-center">
              <Breaky size={142} pose="cheer" className="mx-auto mb-4" />
              <h2 className="text-3xl font-black">Lesson complete!</h2>
              <p className="mt-3 text-xl font-black text-grass-dark">{score} of {lesson.quiz.length} correct</p>
              <p className="mt-2 text-ink-soft" role="status">
                {practice ? "Practice results aren’t saved." : failed ? "Couldn’t save. Your answers are still here." :
                  pending || !result ? "Saving…" : result.firstTime ? `You earned ${result.xpGained} XP.` : "Review complete. You’ve already earned XP for this lesson."}
              </p>
              {failed && <Button className="mt-4" onClick={() => save(answers)}>Try saving again</Button>}
            </div>
            {score !== answers.length && (
              <details>
                <summary className="trail-link">Review missed questions <ChevronDown size={16} /></summary>
                {lesson.quiz.map((question, i) => answers[i] !== question.answer && (
                  <div key={i} className="mb-4">
                    <h3 className="font-extrabold">{question.q}</h3>
                    <p className="my-1 font-bold text-grass-dark">{question.options[question.answer]}</p>
                    <p>{question.explain}</p>
                  </div>
                ))}
              </details>
            )}
            <Sources lesson={lesson} />
            <Link className="trail-link" href={`/play${suffix}`}>Try a break away from the screen <ArrowRight size={18} /></Link>
            {(practice || result) && nextLesson && (
              <Link href={`/learn/${nextLesson.slug}${suffix}`} className="mt-5 flex items-center gap-3 rounded-control bg-sky-soft p-4">
                <span className="flex-1 font-black"><small className="block text-sky-dark">Next lesson</small>{nextLesson.title}</span>
                <ChevronRight size={21} />
              </Link>
            )}
          </>
        )}
      </div>
      <footer className="lesson-footer">
        {done ? (
          <div className="w-full text-center">
            <ButtonLink href={library}>Back to lessons</ButtonLink>
            <Link className="trail-link" href={fromCove ? "/cove" : "/home"}>{fromCove ? "Back to The Cove" : "Back to Today"}</Link>
          </div>
        ) : (
          <>
            {step > 0 && (
              <button aria-label="Previous step" className="grid size-12 shrink-0 place-items-center rounded-control bg-cloud" onClick={previous}>
                <ArrowLeft size={20} />
              </button>
            )}
            <Button disabled={!!q && picked === null} onClick={advance}>
              {q && !checked ? "Check answer" : step === total - 1 ? "Finish lesson" : step === 1 ? "Try it" : step === 2 ? "Start quiz" : "Continue"}
              <ArrowRight size={19} />
            </Button>
          </>
        )}
      </footer>
    </article>
  );
}
