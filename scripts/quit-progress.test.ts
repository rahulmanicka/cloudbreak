import assert from "node:assert/strict";
import test from "node:test";
import { quitProgress, recentWeeks } from "../src/lib/progress";

const today = "2026-12-13";
const start = "2026-12-03";
const weekly = 2100;

test("no quit date, no spending, and a future quit date have distinct states", () => {
  assert.deepEqual(quitProgress(null, today, {}), { days: null, until: 0, saved: null });
  assert.equal(quitProgress(start, today, {}).saved, null);
  assert.deepEqual(quitProgress("2026-12-15", today, {}, weekly), { days: 0, until: 2, saved: 0 });
});

test("logging use or missing a day preserves every earlier entry", () => {
  const logs = { "2026-12-04": false, "2026-12-07": false, [today]: true };
  assert.deepEqual(quitProgress(start, today, logs, weekly), { days: 2, until: -10, saved: 600 });
  logs[today] = false;
  assert.deepEqual(quitProgress(start, today, logs, weekly), { days: 3, until: -10, saved: 900 });
});

test("only confirmed days in the plan contribute to savings", () => {
  const logs = { "2026-12-02": false, "2026-12-04": true, "2026-12-14": false, "2026-12-12": false };
  assert.deepEqual(quitProgress(start, today, logs, weekly), { days: 1, until: -10, saved: 300 });
});

test("weekly comparisons distinguish unlogged days from both answers across a year boundary", () => {
  const [now, before] = recentWeeks("2027-01-01", { "2026-12-25": true, "2026-12-26": false });
  assert.equal(now[0].used, false);
  assert.equal(now[6].used, null);
  assert.equal(before[6].used, true);
});
