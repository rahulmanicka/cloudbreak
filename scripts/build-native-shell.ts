// Builds the files bundled inside the iPhone app (Capacitor webDir = native-shell/).
// The app loads the live site; when it can't (no signal), Capacitor shows offline.html instead
// (server.errorPath). That page works with no network: SOS breathing timer, crisis lines, and all
// lessons with their quizzes and sources, generated from src/content/lessons.ts so it never drifts.
// Run: npm run native:shell   (also runs as part of npm run cap:sync)
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LESSONS } from "../src/content/lessons";
import { CRISIS_RESOURCES } from "../src/content/resources";
import { LIVE_URL } from "../capacitor.config";

const OUT = join(process.cwd(), "native-shell");
mkdirSync(OUT, { recursive: true });
copyFileSync(join(process.cwd(), "public", "breaky", "calm.webp"), join(OUT, "breaky.webp"));

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Only what the page needs: no emoji (design rule), no React-only visuals.
const lessons = LESSONS.map((l) => ({
  title: l.title,
  cards: l.cards.map((c) => ({ title: c.title, body: c.body })),
  quiz: l.quiz,
  citations: l.citations.map((c) => ({ title: c.title, org: c.org, url: c.url })),
}));

const crisis = CRISIS_RESOURCES.map(
  (r) => `<a class="crisis" href="${esc(r.href)}"><b>${esc(r.name)}</b><span>${esc(r.action)}</span></a>`,
).join("");

const offline = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Cloudbreak (offline)</title>
<style>
  :root { --brand:#1CB0F6; --brand-dark:#1899D6; --ink:#141B34; --soft:#5B6478; --sky:#E8F6FF; --coral:#F2545B; --grass:#10B39B; --line:#E6EAF0; }
  * { box-sizing: border-box; }
  body { margin:0; font-family: ui-rounded, "SF Pro Rounded", system-ui, -apple-system, sans-serif; color:var(--ink); background:#fbfcff;
         padding: calc(env(safe-area-inset-top) + 16px) 18px calc(env(safe-area-inset-bottom) + 24px); }
  h1 { font-size: 30px; margin: 4px 0; font-weight: 900; } h2 { font-size: 20px; font-weight: 900; margin: 28px 0 10px; }
  p { line-height: 1.45; } .muted { color: var(--soft); }
  .top { display:flex; align-items:center; gap:12px; } .top img { width:64px; height:64px; }
  button, .btn { font: inherit; font-weight: 800; border: 0; border-radius: 16px; padding: 12px 16px; cursor: pointer; }
  .primary { background: var(--brand); color: #fff; box-shadow: 0 4px 0 var(--brand-dark); width: 100%; }
  .ghost { background: #fff; color: var(--brand-dark); box-shadow: inset 0 0 0 1px var(--line); }
  .card { background:#fff; border-radius: 22px; padding: 16px; box-shadow: 0 1px 0 var(--line), 0 0 0 1px var(--line); margin-bottom: 10px; }
  .ring { width: 220px; height: 220px; margin: 8px auto; border-radius: 50%; background: var(--sky); display:flex; align-items:center; justify-content:center; flex-direction:column; }
  .breath { width: 120px; height: 120px; border-radius: 50%; background: var(--brand); opacity:.85; transition: transform 4s ease-in-out; }
  .ring b { font-size: 34px; margin-top: 10px; }
  .crisis { display:flex; justify-content:space-between; gap:10px; background: var(--coral); color:#fff; text-decoration:none; border-radius:16px; padding:14px; margin-bottom:8px; }
  .lesson-btn { display:block; width:100%; text-align:left; background:#fff; box-shadow: inset 0 0 0 1px var(--line); margin-bottom: 8px; }
  .opt { display:block; width:100%; text-align:left; margin: 6px 0; background:#fff; box-shadow: inset 0 0 0 2px var(--line); }
  .opt.right { box-shadow: inset 0 0 0 2px var(--grass); background:#e6f8f4; } .opt.wrong { box-shadow: inset 0 0 0 2px var(--coral); background:#ffe6e7; }
  .src a { color: var(--brand-dark); } .hidden { display:none; }
</style>
</head>
<body>
  <div class="top"><img src="breaky.webp" alt=""><div><h1>You're offline</h1><p class="muted" style="margin:0">Breaky's still here. Lessons and SOS work without signal.</p></div></div>
  <p><button class="primary" id="retry">Try to reconnect</button></p>

  <h2>SOS: ride out a craving</h2>
  <div class="card" style="text-align:center">
    <div class="ring"><div class="breath" id="breath"></div><b id="clock">5:00</b></div>
    <p id="cue" class="muted">Tap start, then breathe in for 4 and out for 6.</p>
    <button class="primary" id="sos">Start 5-minute timer</button>
  </div>
  <div class="card"><b>Drink cold water.</b> <span class="muted">It can help interrupt the craving.</span></div>
  <div class="card"><b>Text a friend you trust.</b> <span class="muted">You're not alone.</span></div>

  <h2>If you're not safe right now</h2>
  ${crisis}

  <h2>Lessons</h2>
  <div id="list"></div>
  <div id="player" class="hidden"></div>

<script>
const LIVE = ${JSON.stringify(LIVE_URL)};
const LESSONS = ${JSON.stringify(lessons)};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

document.getElementById("retry").onclick = () => { location.href = LIVE + "/home"; };

// SOS timer + breathing (in 4s, out 6s)
let left = 300, timer = null, phase = 0;
const clock = document.getElementById("clock"), breath = document.getElementById("breath"), cue = document.getElementById("cue");
function tick() {
  left--; clock.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  if (left <= 0) { clearInterval(timer); timer = null; cue.textContent = "You rode it out. That's huge."; breath.style.transform = "scale(1)"; return; }
  phase = (phase + 1) % 10;
  if (phase === 0) { breath.style.transition = "transform 4s ease-in-out"; breath.style.transform = "scale(1.5)"; cue.textContent = "Breathe in…"; }
  if (phase === 4) { breath.style.transition = "transform 6s ease-in-out"; breath.style.transform = "scale(0.8)"; cue.textContent = "…and out"; }
}
document.getElementById("sos").onclick = (e) => {
  if (timer) { clearInterval(timer); timer = null; e.target.textContent = "Resume"; return; }
  if (left <= 0) left = 300;
  phase = 9; tick(); timer = setInterval(tick, 1000); e.target.textContent = "Pause";
};

// Lessons: list → cards → quiz → sources
const list = document.getElementById("list"), player = document.getElementById("player");
LESSONS.forEach((l, i) => {
  const b = document.createElement("button");
  b.className = "lesson-btn"; b.innerHTML = "<b>Lesson " + (i + 1) + "</b><br>" + esc(l.title);
  b.onclick = () => open(i); list.appendChild(b);
});
function open(i) {
  const l = LESSONS[i]; let step = 0;
  list.classList.add("hidden"); player.classList.remove("hidden");
  const steps = [...l.cards.map((c) => ({ card: c })), ...l.quiz.map((q) => ({ q })), { done: true }];
  function render() {
    const s = steps[step];
    let h = '<button class="ghost" id="back">← All lessons</button><p class="muted">Lesson ' + (i + 1) + " · " + (step + 1) + " of " + steps.length + "</p>";
    if (s.card) h += '<div class="card"><h2 style="margin-top:0">' + esc(s.card.title) + "</h2><p>" + esc(s.card.body) + '</p></div><button class="primary" id="next">Next</button>';
    else if (s.q) {
      h += '<div class="card"><b>' + esc(s.q.q) + "</b>" + s.q.options.map((o, k) => '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>").join("") + '<p id="why" class="muted"></p></div><button class="primary hidden" id="next">Next</button>';
    } else {
      h += '<div class="card"><h2 style="margin-top:0">Lesson done</h2><p class="muted">Reconnect to save your XP.</p></div><div class="card src"><b>Sources</b>' +
        l.citations.map((c) => '<p><a href="' + esc(c.url) + '">' + esc(c.title) + "</a><br><span class=muted>" + esc(c.org) + "</span></p>").join("") + "</div>";
    }
    player.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("back").onclick = () => { player.classList.add("hidden"); list.classList.remove("hidden"); };
    const next = document.getElementById("next"); if (next) next.onclick = () => { step++; render(); };
    player.querySelectorAll(".opt").forEach((btn) => btn.onclick = () => {
      const k = Number(btn.dataset.k); const right = k === s.q.answer;
      btn.classList.add(right ? "right" : "wrong");
      if (right) { document.getElementById("why").textContent = s.q.explain; next.classList.remove("hidden"); }
    });
  }
  render();
}
</script>
</body>
</html>
`;

writeFileSync(join(OUT, "offline.html"), offline);
// Capacitor requires an index.html in webDir. The app loads LIVE_URL directly, so this is only a fallback.
writeFileSync(
  join(OUT, "index.html"),
  `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${LIVE_URL}/home"></head><body></body></html>\n`,
);
console.log(`native-shell/ written: offline.html (${lessons.length} lessons), index.html, breaky.webp`);
