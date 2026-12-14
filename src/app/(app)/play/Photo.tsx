"use client";

import Image from "next/image";
import { Camera, X } from "lucide-react";
import { useEffect, useState } from "react";

// The file never enters a form, persistent storage, or a server action.
export function Photo() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  return (
    <div className="mt-4">
      {url && <div className="relative">
        <Image src={url} alt="Private activity photo" width={640} height={400} unoptimized
          onError={() => { setUrl(""); setError("Can’t display this photo. Try a JPEG or skip it."); }}
          className="max-h-56 w-full rounded-control bg-cloud object-contain" />
        <button aria-label="Remove photo" onClick={() => setUrl("")}
          className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-white shadow-paper"><X size={18} /></button>
      </div>}
      <label className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border border-line font-extrabold text-sky-dark focus-within:ring-2">
        <Camera size={18} /> {url ? "Change photo" : "Add a photo for yourself"}
        <input type="file" accept="image/*" className="sr-only" onChange={e => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          setError("");
          if (f.size > 15 * 1024 * 1024 || !f.type.startsWith("image/") || f.type.includes("svg")) {
            setError("Choose a photo under 15 MB or skip it.");
            return;
          }
          setUrl(URL.createObjectURL(f));
        }} />
      </label>
      {error && <p role="alert" className="text-sm text-coral-dark">{error}</p>}
      <p className="mt-2 text-sm text-ink-soft">Optional. Snap an object, leave people out. Cloudbreak never uploads the photo and clears the preview when you leave.</p>
    </div>
  );
}
