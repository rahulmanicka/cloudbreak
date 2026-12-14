"use client";

import { useEffect, useState } from "react";
import { ArrowDown, Check, ChevronRight, RotateCcw } from "lucide-react";
import type { Activity } from "@/content/lessons";
import { LessonArt } from "@/components/LessonArt";
import { haptic } from "@/lib/native";

function Loop() {
  const steps = [
    ["A familiar cue", "You reach the bus stop where you used to vape."],
    ["An urge", "Your brain remembers the nicotine reward and you notice a craving."],
    ["A new response", "You put on a song and walk to the next stop with a friend."],
  ];
  const [picked, setPicked] = useState<number[]>([]);
  const [hint, setHint] = useState(false);
  return (
    <>
      <h2>Change the loop</h2>
      <p>Put these moments in order. Start with the cue.</p>
      <div className="space-y-2">
        {[2, 0, 1].map((i) => (
          <button className="trail-choice" key={i} disabled={picked.includes(i)}
            aria-pressed={picked.includes(i)} onClick={() => {
              if (i !== picked.length) return setHint(true);
              setPicked([...picked, i]);
              setHint(false);
              haptic("tap");
            }}>
            <span className="choice-key">{picked.includes(i) ? i + 1 : "?"}</span>
            {steps[i][1]}
          </button>
        ))}
      </div>
      <p className="trail-note" role="status">
        {picked.length === steps.length ? "You spotted the cue and changed the response. Try picking a song before you leave school." :
          (hint ? "Try again. " : "") + "Look for " + steps[picked.length][0].toLowerCase() + "."}
      </p>
    </>
  );
}

function Wave() {
  const [position, move] = useState(1);
  const stops = ["Notice the first hint of an urge.", "Pick one thing to do differently.", "The peak can feel strong. Try a slow breath.", "Keep going with the activity you chose.", "What helped you through that moment?"];
  const y = (x: number) => 108 - 80 * Math.sin(Math.PI * x / 100) ** 2;
  const line = Array.from({ length: 101 }, (_, i) => `${i * 3},${y(i)}`).join(" ");
  return (
    <>
      <h2>Follow the wave</h2>
      <p>Move the sun across this example craving. Yours might feel different.</p>
      <div className="rounded-card bg-sky-soft p-4">
        <svg viewBox="-14 0 328 135" width="100%" aria-hidden="true">
          <polygon points={`0,130 ${line} 300,130`} fill="var(--color-sky)" />
          <polyline points={line} stroke="var(--color-sky-dark)" fill="none" strokeWidth="4" />
          <circle cx={position * 3} cy={y(position)} r="12" stroke="white" strokeWidth="3" fill="var(--color-sun)" />
        </svg>
        <input type="range" min="0" max="100" aria-label="Move along the wave" value={position}
          onChange={(e) => move(e.target.valueAsNumber)} className="h-11 w-full" />
        <div className="flex justify-between text-sm font-bold"><span>Building</span><span>Peak</span><span>Fading</span></div>
      </div>
      <p role="status" className="trail-note">{stops[Math.min(4, Math.floor(position / 20))]}</p>
    </>
  );
}

function Pack() {
  const things = [
    ["Water bottle", "A drink between classes"],
    ["Gum or a snack", "Something to do with your mouth"],
    ["A favorite playlist", "A change of focus"],
    ["A friend to check in", "Someone to text after lunch"],
  ];
  const [packed, setPacked] = useState<number[]>([]);
  return (
    <>
      <h2>Pack your day-one kit</h2>
      <p>Pick the things you want to have ready. Tap again to unpack.</p>
      <div className="space-y-2">{things.map(([name, why], i) => (
        <button key={name} className="trail-choice" aria-pressed={packed.includes(i)}
          onClick={() => setPacked(packed.includes(i) ? packed.filter((v) => v !== i) : [...packed, i])}>
          <span className="choice-key">{packed.includes(i) && <Check size={18} />}</span>
          <span>{name}<small className="block font-medium">{why}</small></span>
        </button>
      ))}</div>
      <p role="status" className="trail-note">{packed.length ? `${packed.length} selected. Which could you get ready tonight?` : "Your practice kit is empty."}</p>
    </>
  );
}

const triggerExamples = [
  ["Someone offers you a vape.", 0, "You can practice a short reply before you go."],
  ["You feel nervous before a test.", 2, "Name the feeling and take a slow breath."],
  ["You automatically reach for a vape when scrolling.", 1, "A familiar routine can become a cue. Try putting your phone away for a bit."],
] as const;

function Sort() {
  const [index, setIndex] = useState(0);
  const [answer, pick] = useState<number | null>(null);
  const item = triggerExamples[index];
  const correct = item[1] === answer;
  return (
    <>
      <h2>Which trigger fits?</h2>
      <p>Scene {index + 1} of {triggerExamples.length}</p>
      <p className="trail-note">{item[0]}</p>
      <div className="space-y-2">{["Social", "Everyday", "Emotional"].map((name, i) => (
        <button key={name} className="trail-choice" aria-pressed={answer === i} disabled={correct}
          onClick={() => pick(i)}>{name}{correct && i === answer && <Check size={18} />}</button>
      ))}</div>
      <p role="status">{correct ? item[2] : answer !== null ? "Look for the strongest clue. Try another category." : "Think about the person, routine or feeling."}</p>
      {correct && index + 1 < triggerExamples.length && (
        <button className="trail-link" onClick={() => { setIndex(index + 1); pick(null); }}>Next scene <ChevronRight size={18} /></button>
      )}
    </>
  );
}

function Message() {
  const starts = ["Can we talk privately?", "I’d like to quit vaping.", "I’m worried about asking for help."];
  const asks = ["What stays private?", "Can you help me make a plan?", "Can we talk after school?"];
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(0);
  return (
    <>
      <h2>Rehearse the first sentence</h2>
      <p>Put two lines together and try saying them out loud. This stays on your screen.</p>
      <label>Open with
        <select value={first} onChange={e => setFirst(Number(e.target.value))}>
          {starts.map((text, i) => <option key={text} value={i}>{text}</option>)}
        </select>
      </label>
      <ArrowDown size={18} className="mx-auto text-sky-dark" />
      <label>Then ask
        <select value={second} onChange={e => setSecond(Number(e.target.value))}>
          {asks.map((text, i) => <option key={text} value={i}>{text}</option>)}
        </select>
      </label>
      <p className="trail-note" aria-live="polite">“{starts[first]} {asks[second]}”</p>
    </>
  );
}

function Reset() {
  const [until, setUntil] = useState(0);
  const [left, setLeft] = useState(10);
  useEffect(() => {
    if (!until) return;
    const interval = setInterval(() => {
      const value = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(value);
      if (!value) setUntil(0);
    }, 100);
    return () => clearInterval(interval);
  }, [until]);
  const cue = !until ? left === 0 ? "How do you feel?" : "Ready?" : left > 6 ? "Breathe in" : "Breathe out";
  return (
    <>
      <h2>Try one breath</h2>
      <p>Follow the circle if it feels comfortable. You can stop or skip this at any time.</p>
      <div className="trail-breath" data-phase={!until ? "rest" : left > 6 ? "in" : "out"}>
        <strong role="status">{cue}</strong>
        {until > 0 && <span>{left > 6 ? left - 6 : left}</span>}
      </div>
      <button className="trail-link mx-auto" onClick={() => {
        setUntil(until ? 0 : Date.now() + 10000);
        setLeft(10);
      }}>{until ? "Stop" : left === 0 ? "Try again" : "Start one breath"}</button>
    </>
  );
}

function Restart() {
  const lines = [
    ["I took a hit at a party.", "I can practice saying “No thanks, I’m quitting” before the next one."],
    ["I vaped when I was stressed.", "Next time, I’ll text a friend before I reach for a vape."],
    ["I used on the way home.", "I can try a different route or walk with someone tomorrow."],
  ];
  const [reply, setReply] = useState<number | null>(null);
  return (
    <>
      <h2>What comes next?</h2>
      <p>Pick a moment to practice turning a setback into a plan.</p>
      <div className="space-y-2">{lines.map(([line], i) => (
        <button key={line} className="trail-choice" onClick={() => setReply(i)} aria-pressed={reply === i}>{line}</button>
      ))}</div>
      {reply !== null && <p role="status" className="trail-note">{lines[reply][1]}</p>}
    </>
  );
}

function Money() {
  const [weekly, setWeekly] = useState(15);
  const [goal, setGoal] = useState(60);
  return (
    <>
      <h2>Try a savings goal</h2>
      <p>Change the example to see how the timing works. Your quit plan stays the same.</p>
      <label>Set aside ${weekly} a week
        <input type="range" min="1" max="100" value={weekly} onChange={e => setWeekly(e.target.valueAsNumber)} />
      </label>
      <label>Goal of ${goal}
        <input type="range" min="10" max="500" step="5" value={goal} onChange={e => setGoal(e.target.valueAsNumber)} />
      </label>
      <div role="status" className="trail-note">
        <strong className="block text-2xl font-black">{Math.ceil(goal / weekly)} {weekly >= goal ? "week" : "weeks"} to reach ${goal}</strong>
        At that rate, you could put aside ${weekly * 52} in a year.
      </div>
      <button className="trail-link" onClick={() => { setWeekly(15); setGoal(60); }}><RotateCcw size={16} /> Reset example</button>
    </>
  );
}

const activities = { loop: Loop, wave: Wave, pack: Pack, sort: Sort, message: Message, reset: Reset, restart: Restart, money: Money };

export function Practice({ kind, art, offline = false }: { kind: Activity; art: number; offline?: boolean }) {
  const Exercise = activities[kind];
  return (
    <div className="trail-practice">
      <LessonArt art={art} base={offline ? "./" : undefined} className="activity-art" />
      <Exercise />
    </div>
  );
}
