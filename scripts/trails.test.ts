import assert from "node:assert/strict";
import test from "node:test";
import { origin, planWalk, pointAt, trails, type Stop } from "../src/app/cove/trails";
import { places } from "../src/app/cove/tour";

const stops = Object.keys(trails) as Stop[];
const walk = (stop: Stop) => planWalk(origin, stop, 390, 720);

test("the tour covers every walking route once, ending at the tree", () => {
  assert.deepEqual(places.map(p => p.key).sort(), [...stops].sort());
  assert.equal(places.at(-1)?.key, "garden");
  for (const place of places) {
    const [x, y] = pointAt(walk(place.key).destination);
    assert.ok(Math.abs(place.x - x) < 20 && Math.abs(place.y - y) < 16,
      `Breaky should arrive inside the spotlight for ${place.name}`);
  }
});

test("all destinations connect in both directions without jumping across forks", () => {
  for (const a of stops) for (const b of stops) {
    const start = walk(a).destination;
    const route = planWalk(start, b, 390, 720);
    const end = walk(b).destination;
    assert.deepEqual(pointAt(route.sample(0).cursor), pointAt(start));
    assert.deepEqual(pointAt(route.sample(1).cursor), pointAt(end));
    assert.equal(route.distance === 0, a === b);
    assert.ok(Math.abs(route.distance - planWalk(end, a, 390, 720).distance) < 0.0001);
    assert.ok(route.distance <= walk(a).distance + walk(b).distance + 0.001);
  }
  const across = planWalk(walk("light").destination, "pier", 390, 720);
  assert.ok(across.distance < walk("light").distance);
});

test("a second tap starts from the exact mid-step position on any screen shape", () => {
  for (const a of stops) for (const b of stops) {
    for (const fraction of [.01, .33, .61, .99]) {
      const from = walk(a).sample(fraction).cursor;
      const turn = planWalk(from, b, 320, 425);
      assert.deepEqual(pointAt(turn.sample(0).cursor), pointAt(from));
      let [x, y] = pointAt(from);
      for (let i = 1; i <= 100; i++) {
        const [nx, ny] = pointAt(turn.sample(i / 100).cursor);
        assert.ok(Math.hypot((nx - x) * 3.2, (ny - y) * 4.25) <= turn.distance / 100 + 0.00001);
        [x, y] = [nx, ny];
      }
      assert.deepEqual([x, y], pointAt(walk(b).destination));
    }
  }
});
