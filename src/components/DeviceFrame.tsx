"use client";

import { Maximize2, Minimize2, Wifi } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isNativeApp } from "@/lib/native";

function PhoneClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    function tick() {
      const date = new Date();
      setTime(`${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`);
    }
    tick();
    const interval = window.setInterval(tick, 15000);
    return () => window.clearInterval(interval);
  }, []);
  return <span>{time}</span>;
}

function StatusBar() {
  return (
    <div className="device-status" aria-hidden="true">
      <PhoneClock />
      <span className="device-camera" />
      <span className="device-signal">
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
          {[4, 6, 9, 12].map((h, i) => (
            <rect key={h} x={i * 4.6} y={12 - h} width="3.5" height={h} rx="1" />
          ))}
        </svg>
        <Wifi size={17} strokeWidth={3} />
        <svg width="25" height="12" viewBox="0 0 25 12" fill="currentColor">
          <rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="currentColor" opacity=".45" />
          <rect x="2" y="2" width="18" height="8" rx="2" />
          <path d="M23 4q3 2 0 4z" opacity=".55" />
        </svg>
      </span>
    </div>
  );
}

export function DeviceFrame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const screen = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [native, setNative] = useState(false);
  const ExpandIcon = expanded ? Minimize2 : Maximize2;
  const label = expanded ? "Show iPhone frame" : "Expand app";
  useEffect(() => setNative(isNativeApp()), []);

  // The phone has its own scrollport. Next handles document scrolling on actual phones.
  useLayoutEffect(() => {
    screen.current?.scrollTo(0, 0);
  }, [path]);

  function changeView() {
    const top = screen.current?.scrollTop || window.scrollY;
    setExpanded(!expanded);
    requestAnimationFrame(() => {
      const el = screen.current;
      if (el && el.scrollHeight > el.clientHeight) el.scrollTo(0, top);
      else window.scrollTo(0, top);
    });
  }

  return (
    <div
      className="device-stage"
      data-framed={!expanded && !native}
      onWheel={(event) => {
        // A wheel gesture over the illustration should also move the app.
        const el = screen.current;
        if (!el || event.ctrlKey || el.contains(event.target as Node)) return;
        const port = el.querySelector<HTMLElement>(".cove main:not([hidden])") ?? el;
        if (port.scrollHeight > port.clientHeight) {
          port.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? port.clientHeight : 1);
        }
      }}
    >
      <div className="device-case">
        <div className="device-glass">
          <StatusBar />
          <div ref={screen} className="device-screen">{children}</div>
          <div className="device-indicator" aria-hidden="true" />
        </div>
      </div>
      {!native && (
        <button type="button" className="device-toggle" aria-label={label} title={label} onClick={changeView}>
          <ExpandIcon size={20} />
        </button>
      )}
    </div>
  );
}
