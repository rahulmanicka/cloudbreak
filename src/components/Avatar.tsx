"use client";

import { useState } from "react";
import Image from "next/image";

const AVATARS = ["sun", "frog", "planet", "peach", "leaf", "fox"];

function avatarFor(name: string) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATARS[hash % AVATARS.length];
}

export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const src = `/avatars/${avatarFor(name)}.webp`;
  const [loaded, setLoaded] = useState("");
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-sky-soft font-black text-sky-dark"
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      {name.charAt(0).toUpperCase()}
      <Image
        src={src}
        onLoad={() => setLoaded(src)}
        onError={() => setLoaded("")}
        alt=""
        width={size * 2}
        height={size * 2}
        className={`absolute inset-0 h-full w-full bg-white object-cover ${loaded === src ? "" : "opacity-0"}`}
      />
    </span>
  );
}
