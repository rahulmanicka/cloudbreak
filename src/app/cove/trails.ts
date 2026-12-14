// Percent coordinates follow the sandy path, with the central bend as the origin.
// Shared point references are junctions. A cursor can also be partway along an edge.
type Point = readonly [number, number];
const start: Point = [50, 66];
const upper: Point[] = [start, [45, 62], [44, 59], [45, 57.5]];
const bend: Point[] = [...upper, [49, 55.5], [53, 54], [54, 51.5]];
const fork: Point[] = [...bend, [53, 49], [47, 45], [46, 42], [49, 39], [50, 37], [47, 34]];
const lower: Point[] = [start, [51, 69], [49, 72], [44, 76], [44, 78.5], [48, 80.5]];

export const trails = {
  light: [...fork, [42, 32.5], [35, 31.5], [29, 30], [25.5, 28.5], [26, 26], [23, 24.5]],
  pier: [...fork, [52, 33], [59, 32], [61, 30], [62, 28], [66, 26]],
  court: [...upper, [40, 56.5], [34, 55.5], [29, 54], [26, 52]],
  beach: [...bend, [60, 49], [63, 47.5], [67, 44]],
  room: [...lower, [40, 79], [34, 78], [29, 76], [27, 74]],
  garden: [...lower, [55, 82], [60, 81], [65, 79], [68, 77]],
} satisfies Record<string, Point[]>;

export type Stop = keyof typeof trails;
export type Cursor = { stop: Stop; index: number };
export const origin: Cursor = { stop: "light", index: 0 };

export function pointAt({ stop, index }: Cursor): Point {
  const path = trails[stop];
  const i = Math.floor(index);
  const a = path[i];
  const b = path[i + 1] ?? a;
  return [a[0] + (b[0] - a[0]) * (index - i), a[1] + (b[1] - a[1]) * (index - i)];
}

export function planWalk(from: Cursor, stop: Stop, width: number, height: number) {
  const previous = trails[from.stop];
  const next = trails[stop];
  let shared = 0;
  while (shared + 1 < previous.length && previous[shared + 1] === next[shared + 1]) shared++;
  const fork = Math.min(from.index, shared);
  const segments: { stop: Stop; start: number; end: number; dx: number; length: number; distance: number }[] = [];
  let distance = 0;

  function edge(stop: Stop, start: number, end: number) {
    const a = pointAt({ stop, index: start });
    const b = pointAt({ stop, index: end });
    const dx = (b[0] - a[0]) * width / 100;
    const dy = (b[1] - a[1]) * height / 100;
    const length = Math.hypot(dx, dy);
    segments.push({ stop, start, end, dx, length, distance });
    distance += length;
  }

  for (let i = from.index; i > fork; i = Math.ceil(i) - 1) edge(from.stop, i, Math.ceil(i) - 1);
  for (let i = fork; i < next.length - 1; i = Math.floor(i) + 1) edge(stop, i, Math.floor(i) + 1);

  const destination = { stop, index: next.length - 1 };
  return {
    destination, distance,
    sample(progress: number) {
      const traveled = distance * progress;
      const segment = segments.find(s => s.distance + s.length > traveled);
      if (!segment) return { cursor: destination, dx: 0 };
      const { stop, start, end, dx } = segment;
      const index = start + ((traveled - segment.distance) / segment.length) * (end - start);
      return { cursor: { stop, index }, dx };
    },
  };
}
