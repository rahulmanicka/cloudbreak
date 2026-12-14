"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, LifeBuoy, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { haptic } from "@/lib/native";

// Soft, filtered noise generated on-device. No recording or permissions.
function makeSurf() {
  const context = new AudioContext();
  const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const water = context.createBiquadFilter();
  water.type = "lowpass";
  water.frequency.value = 650;
  const volume = context.createGain();
  volume.gain.value = 0;
  noise.connect(water).connect(volume).connect(context.destination);
  noise.start();
  return {
    swell(phase: number) {
      const strength = phase <= 4 ? phase / 4 : (10 - phase) / 6;
      volume.gain.setTargetAtTime(.05 + strength * .15, context.currentTime, .24);
      water.frequency.setTargetAtTime(450 + strength * 600, context.currentTime, .24);
    },
    stop() { void context.close(); },
  };
}

export function Breath({ close }: { close: () => void }) {
  const [left, setLeft] = useState(60);
  const [end, setEnd] = useState(() => Date.now() + 60000);
  const [sound, setSound] = useState(false);
  const surf = useRef<ReturnType<typeof makeSurf> | null>(null);
  const phase = (60 - left) % 10;
  const inhale = phase < 4;
  const count = inhale ? 4 - phase : 10 - phase;
  const done = left === 0;
  const playing = !!end && !done;
  const Action = done ? Check : playing ? Pause : Play;

  useEffect(() => {
    if (!end) return;
    function tick() {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) {
        setEnd(0);
        haptic("success");
      }
    }
    const interval = window.setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [end]);

  useEffect(() => {
    if (playing && sound) surf.current?.swell(phase);
    else {
      surf.current?.stop();
      surf.current = null;
    }
  }, [playing, sound, phase]);

  useEffect(() => () => surf.current?.stop(), []);
  useEffect(() => {
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [close]);

  function enableSound() {
    try {
      surf.current = makeSurf();
      setSound(true);
    } catch {
      setSound(false);
    }
  }

  function toggle() {
    if (done) return close();
    haptic("tap");
    if (!playing && sound) enableSound();
    setEnd(playing ? 0 : Date.now() + left * 1000);
  }

  return (
    <main className="cove-night">
      <header className="cove-top">
        <button onClick={close} aria-label="Close breathing exercise" autoFocus><X size={20} /></button>
        <Link href="/help" aria-label="Get real help"><LifeBuoy size={18} /> Help</Link>
      </header>
      <div className="breath-title">
        <h1 role="status">{done ? "You did it" : !playing ? "Paused" : inhale ? "Breathe in" : "Breathe out"}</h1>
        <p>{done ? "One minute for yourself." : playing ? `${count} ${count === 1 ? "second" : "seconds"}` : "Take your time."}</p>
      </div>
      <div className="cove-halo" data-phase={playing ? inhale ? "in" : "out" : "still"} />
      <div className="breath-controls">
        <div className="breath-track" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i}><i style={{ width: `${Math.min(100, Math.max(0, (60 - left - i * 10) * 10))}%` }} /></span>
          ))}
        </div>
        <p role="timer">{left === 60 ? "1:00" : `0:${String(left).padStart(2, "0")}`}</p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <button onClick={toggle} className="btn-3d flex items-center gap-2 rounded-full bg-white px-6 py-3 font-black text-ink">
            <Action size={18} /> {done ? "Done" : playing ? "Pause" : "Resume"}
          </button>
          {!done && (
            <button
              aria-label="Ocean sounds"
              aria-pressed={sound}
              onClick={() => sound ? setSound(false) : playing ? enableSound() : setSound(true)}
              className="grid size-12 place-items-center rounded-full border border-white/50"
            >
              {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
