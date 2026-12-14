"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { Breaky } from "@/components/BreakyAvatar";
import { VISUALS } from "@/components/visuals";
import { Button, ButtonLink } from "@/components/ui";
import type { Lesson } from "@/content/lessons";
import { haptic } from "@/lib/native";
import { completeLesson, type CompleteResult } from "../actions";

type Step = { kind: "card"; i: number } | { kind: "quiz"; i: number } | { kind: "done" };

export function LessonPlayer({ lesson, practice }: { lesson: Lesson; practice: boolean }) {
  const total = lesson.cards.length + lesson.quiz.length;
  const [step, setStep] = useState<Step>({ kind: "card", i: 0 });
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    document.querySelector(".device-screen")?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [step]);

  const position = step.kind === "card" ? step.i : step.kind === "quiz" ? lesson.cards.length + step.i : total;

  function finish(all: number[]) {
    setStep({ kind: "done" });
    if (practice) {
      haptic("success");
      return;
    }
    setFailed(false);
    start(async () => {
      try {
        setResult(await completeLesson(lesson.slug, all));
        haptic("success");
        router.refresh();
      } catch {
        setFailed(true);
      }
    });
  }

  function next() {
    if (step.kind === "card") {
      setStep(step.i + 1 < lesson.cards.length ? { kind: "card", i: step.i + 1 } : { kind: "quiz", i: 0 });
    } else if (step.kind === "quiz") {
      const all = [...answers, picked!];
      setAnswers(all);
      setPicked(null);
      setChecked(false);
      if (step.i + 1 < lesson.quiz.length) setStep({ kind: "quiz", i: step.i + 1 });
      else finish(all);
    }
  }

  return (
    <div className="flex min-h-[70dvh] flex-col">
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <Link href="/learn" className="flex min-h-11 items-center gap-2 font-bold text-sky-dark">
            <ArrowLeft size={20} /> Lessons
          </Link>
          <p className="text-sm font-bold text-ink-soft">
            Step {Math.min(position + 1, total)} of {total}
          </p>
        </div>
        <progress
          className="lesson-progress mt-2"
          aria-label="Lesson progress"
          max={total}
          value={Math.min(position + 1, total)}
        />
      </div>
      <h1 className="sr-only">{lesson.title}</h1>
      {step.kind === "card" &&
        (() => {
          const card = lesson.cards[step.i];
          const Visual = card.visual ? VISUALS[card.visual] : null;
          return (
            <div key={step.i} className="flex flex-1 flex-col">
              {step.i === 0 ? (
                <Image
                  src={`/lessons/${lesson.slug}.webp`}
                  alt=""
                  width={768}
                  height={768}
                  priority
                  className="mx-auto h-44 w-auto rounded-card object-contain mix-blend-multiply"
                />
              ) : null}
              <h2 className="mt-4 text-2xl font-black leading-tight">{card.title}</h2>
              <p className="mt-3 text-lg font-medium leading-relaxed">{card.body}</p>
              {Visual && (
                <div className="mt-4">
                  <Visual />
                </div>
              )}
              <div className="pt-8">
                <Button onClick={next}>Continue</Button>
                {step.i > 0 && (
                  <button
                    className="mt-2 min-h-11 w-full font-bold text-sky-dark"
                    onClick={() => setStep({ kind: "card", i: step.i - 1 })}
                  >
                    Previous step
                  </button>
                )}
              </div>
            </div>
          );
        })()}

      {step.kind === "quiz" &&
        (() => {
          const q = lesson.quiz[step.i];
          const right = picked === q.answer;
          return (
            <div className="flex flex-1 flex-col">
              {step.i === 0 && (
                <Image
                  src={`/lessons/${lesson.slug}.webp`}
                  alt=""
                  width={768}
                  height={768}
                  className="mx-auto mb-2 h-28 w-auto rounded-card object-contain mix-blend-multiply"
                />
              )}
              <p className="text-sm font-extrabold text-sky-dark">
                Quick check · {step.i + 1} of {lesson.quiz.length}
              </p>
              <h2 className="mt-1 text-2xl font-black leading-tight">{q.q}</h2>
              <div className="mt-4 space-y-2">
                {q.options.map((o, i) => {
                  const state = checked
                    ? i === q.answer
                      ? "border-grass bg-grass-soft text-grass-dark"
                      : i === picked
                        ? "border-coral bg-coral-soft text-coral-dark"
                        : "border-line bg-white opacity-60"
                    : i === picked
                      ? "border-sky bg-sky-soft text-sky-dark"
                      : "border-line bg-white";
                  return (
                    <button
                      key={o}
                      aria-pressed={picked === i}
                      disabled={checked}
                      onClick={() => setPicked(i)}
                      className={`flex w-full items-center justify-between gap-2 rounded-control border-2 px-4 py-3 text-left text-base font-bold ${state}`}
                    >
                      {o}
                      {checked && i === q.answer && (
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-grass-dark text-white">
                          <Check size={16} strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="pt-4">
                {checked && (
                  <div
                    role="status"
                    className={`mb-3 rounded-2xl p-3 font-bold ${right ? "bg-grass-soft text-grass-dark" : "bg-coral-soft text-coral-dark"}`}
                  >
                    {right ? "Nice! " : "Not quite. "}
                    <span className="font-semibold">{q.explain}</span>
                  </div>
                )}
                {checked ? (
                  <Button tone={right ? "grass" : "coral"} onClick={next}>
                    Continue
                  </Button>
                ) : (
                  <Button disabled={picked === null} onClick={() => setChecked(true)}>
                    Check
                  </Button>
                )}
              </div>
            </div>
          );
        })()}

      {step.kind === "done" && (
        <div className="flex flex-1 flex-col items-center text-center">
          <Breaky size={190} pose="cheer" />
          <h2 className="mt-2 text-3xl font-black">Lesson complete!</h2>
          {practice ? (
            <p role="status" className="mt-3 font-bold text-ink-soft">
              {answers.filter((answer, i) => answer === lesson.quiz[i].answer).length} of {lesson.quiz.length} correct.
              {" "}Practice results aren’t saved.
            </p>
          ) : failed ? (
            <div className="mt-4 space-y-3">
              <p role="alert">We couldn’t save your lesson. Your answers are still here.</p>
              <Button onClick={() => finish(answers)}>Try saving again</Button>
            </div>
          ) : pending || !result ? (
            <p className="mt-2 text-ink-soft">Saving…</p>
          ) : (
            <p role="status" className="mt-3 font-bold text-grass-dark">
              {result.firstTime
                ? `You earned ${result.xpGained} XP today.`
                : "Review complete. You’ve already earned XP for this lesson."}
            </p>
          )}
          <details className="mt-6 w-full text-left text-sm">
            <summary className="cursor-pointer font-bold text-ink-soft">Sources for this lesson</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {lesson.citations.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noreferrer" className="text-sky-dark underline">
                    {c.title}
                  </a>{" "}
                  · {c.org}
                </li>
              ))}
            </ul>
          </details>
          <div className="mt-auto w-full pt-6">
            {(practice || result) && <ButtonLink href="/learn">Back to lessons</ButtonLink>}
            <Link href="/home" className="mt-3 inline-flex min-h-11 items-center font-bold text-sky-dark">
              Back to Today
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
