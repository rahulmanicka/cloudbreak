import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { BREAKS, cover, postcard, suggestBreak } from "../src/content/breaks";
import { lessonBySlug } from "../src/content/lessons";

test("each activity has its own artwork and a lesson for reflection", () => {
  assert.equal(new Set(BREAKS.map(b => b.id)).size, BREAKS.length);
  for (const b of BREAKS) {
    assert.ok(existsSync("public" + cover(b.id)));
    assert.ok(lessonBySlug(b.lesson));
  }
  assert.equal(postcard("unknown"), undefined);
  assert.equal(cover("unknown"), "/surf-cove.webp");
});

test("new activities match interests, then stay available for replay", () => {
  assert.equal(suggestBreak([], ["music"]).id, "pier");
  assert.equal(suggestBreak(["pier", "cliff", "court"], ["music"]).id, "beach");
  assert.equal(suggestBreak(BREAKS.map(b => b.id), ["music"]).id, "pier");
});
