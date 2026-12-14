import { createRoot, type Root } from "react-dom/client";
import { Practice } from "../src/app/(app)/learn/[slug]/Practice";
import { LessonArt } from "../src/components/LessonArt";
import type { Activity } from "../src/content/lessons";

let root: Root | undefined;

export function clear() {
  root?.unmount();
  root = undefined;
}

export function cover(element: HTMLElement, art: number) {
  root = createRoot(element);
  root.render(<LessonArt art={art} base="./" className="offline-cover" />);
}

export function practice(element: HTMLElement, kind: Activity, art: number) {
  root = createRoot(element);
  root.render(<Practice art={art} kind={kind} offline />);
}
