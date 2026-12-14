import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BREAKS } from "../src/content/breaks";
import { canWear, growth, outfitFor, OUTFITS, ROOMS, starter, townDetails, type Look } from "../src/content/cove";

const empty = { activities: [], lessons: 0 };

test("starter looks are free, unrecognized selections never qualify", () => {
  assert.ok(canWear(starter, empty));
  assert.ok(canWear({ outfit: "cheer", room: "music" }, empty));
  assert.ok(!canWear({ outfit: "missing", room: "surf" } as unknown as Look, empty));
  assert.ok(!canWear({ outfit: "wave", room: "missing" } as unknown as Look, empty));
});

test("each outfit is tied to its own activity, rooms to cumulative lesson totals", () => {
  for (const b of BREAKS) {
    const outfit = outfitFor(b.id)!.id;
    assert.equal(canWear({ ...starter, outfit }, { activities: [], lessons: 8 }), false);
    assert.equal(canWear({ ...starter, outfit }, { activities: [b.id], lessons: 0 }), true);
  }
  for (const r of ROOMS) {
    assert.equal(canWear({ ...starter, room: r.id }, { activities: [], lessons: r.lessons }), true);
    if (r.lessons) assert.equal(canWear({ ...starter, room: r.id }, { activities: [], lessons: r.lessons - 1 }), false);
  }
});

test("a check-in counts regardless of use, repeats and unknown activities give no extra credit", () => {
  assert.equal(growth(empty, 0).stage, 1);
  assert.equal(growth(empty, 1).stage, 2);
  assert.deepEqual(growth({ activities: ["court", "court", "other"], lessons: 2 }, 1),
    { stage: 3, points: 4, remaining: 6, activities: 1 });
  assert.equal(growth(empty, 100).stage, 4);
  assert.equal(townDetails(empty, 0).filter(i => i.found).length, 0);
  assert.equal(townDetails({ activities: ["court"], lessons: 8 }, 1).filter(i => i.found).length, 4);
});

test("all cottage, map and garden states have artwork", () => {
  const paths = [
    "cove-map", ...townDetails(empty, 0).map(i => "cove-" + i.id),
    ...OUTFITS.map(o => "breaky/" + o.id), ...ROOMS.map(r => "room-" + r.id),
    ...[1, 2, 3, 4].map(i => "garden-" + i),
  ];
  for (const asset of paths) assert.ok(existsSync("public/" + asset + ".webp"), asset);
});
