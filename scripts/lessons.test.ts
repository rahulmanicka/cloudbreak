import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { LESSONS, lessonBySlug } from "../src/content/lessons";
import { lessonXp } from "../src/lib/progress";
import { choices } from "../src/app/(app)/home/cravings";

test("all existing lesson addresses still resolve to one activity each", () => {
  const slugs = [
    "nicotine-and-your-brain", "cravings-pass", "first-week", "know-your-triggers",
    "asking-for-help-is-safe", "stress-without-vaping", "setbacks-arent-failure", "money-math",
  ];
  assert.deepEqual(LESSONS.map((l) => l.slug), slugs);
  assert.equal(new Set(LESSONS.map((l) => l.activity)).size, slugs.length);
  for (const choice of choices) {
    if (choice.href.startsWith("/learn/")) assert.ok(lessonBySlug(choice.href.split("/")[2]));
  }
});

test("the trail has a distinct cover, story, quiz and sources for every stop", () => {
  assert.equal(new Set(LESSONS.map((l) => l.art)).size, LESSONS.length);
  for (const l of LESSONS) {
    assert.ok(existsSync(`public/lessons/trail-${Math.floor(l.art / 4)}.webp`));
    assert.ok(l.cards.length >= 2);
    for (const card of l.cards) assert.ok(card.title && card.body);
    assert.ok(l.citations.length);
    for (const citation of l.citations) assert.equal(new URL(citation.url).protocol, "https:");
    assert.equal(l.quiz.length, 3);
    for (const q of l.quiz) {
      assert.ok(q.q && q.explain && q.options[q.answer]);
      assert.equal(new Set(q.options).size, q.options.length);
    }
    assert.equal(lessonXp(l.quiz.length, l.quiz.length), 30);
  }
});
