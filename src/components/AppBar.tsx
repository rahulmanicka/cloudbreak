"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function AppBar({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (path !== "/home") return;
    const screen = document.querySelector(".device-screen");
    const measure = () => setScrolled((screen?.scrollTop || window.scrollY) > 12);
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    screen?.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("scroll", measure);
      screen?.removeEventListener("scroll", measure);
    };
  }, [path]);
  return <header className="app-bar" data-scrolled={scrolled}>{children}</header>;
}
