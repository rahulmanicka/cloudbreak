"use client";

import { useEffect, useState } from "react";

export function LocalDate() {
  const [date, setDate] = useState("");
  useEffect(() => {
    function updateDay() {
      setDate(new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }));
    }
    updateDay();
    document.addEventListener("visibilitychange", updateDay);
    return () => document.removeEventListener("visibilitychange", updateDay);
  }, []);
  return <>{date}</>;
}
