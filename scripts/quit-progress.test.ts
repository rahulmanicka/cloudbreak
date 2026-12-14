import assert from "node:assert/strict";
import test from "node:test";
import { quitProgress } from "../src/lib/progress";

const today = "2026-12-13";
const start = "2026-12-03";
const weekly = 2100;

test("no quit date, no spending, and a future quit date have distinct states", () => {
  assert.deepEqual(quitProgress(null, today, {}), { days: null, until: 0, saved: null });
  assert.equal(quitProgress(start, today, {}).saved, null);
  assert.deepEqual(quitProgress("2026-12-15", today, {}, weekly), { days: 0, until: 2, saved: 0 });
});

test("use resets the day count, while correcting it restores the count and preserves savings", () => {
  const logs = { [today]: true };
  assert.equal(quitProgress(start, today, logs, weekly).days, 0);
  assert.equal(quitProgress(start, today, logs, weekly).saved, 3000);
  logs[today] = false;
  assert.equal(quitProgress(start, today, logs, weekly).days, 10);
});

test("only completed use days in the plan reduce the estimate", () => {
  const logs = { "2026-12-02": true, "2026-12-04": true, "2026-12-11": true, "2026-12-12": false };
  assert.deepEqual(quitProgress(start, today, logs, weekly), { days: 2, until: -10, saved: 2400 });
});
