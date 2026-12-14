// Builds the files bundled inside the iPhone app (Capacitor webDir = native-shell/).
// The app loads the live site; when it can't (no signal), Capacitor shows offline.html instead
// (server.errorPath). That page works with no network: SOS breathing timer, crisis lines, and all
// lessons with their quizzes and sources, generated from src/content/lessons.ts so it never drifts.
// Run: npm run native:shell   (also runs as part of npm run cap:sync)
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";
import { LESSONS } from "../src/content/lessons";
import { CRISIS_RESOURCES } from "../src/content/resources";
import { LIVE_URL, START_PATH } from "../capacitor.config";

const OUT = join(process.cwd(), "native-shell");
mkdirSync(OUT, { recursive: true });
copyFileSync(join(process.cwd(), "public", "breaky", "calm.webp"), join(OUT, "breaky.webp"));

// Keep the same practice components available without the Next server or a connection.
for (const file of ["trail-0.webp", "trail-1.webp"]) {
  copyFileSync(join(process.cwd(), "public", "lessons", file), join(OUT, file));
}
buildSync({
  entryPoints: ["scripts/offline-practice.tsx"],
  outfile: join(OUT, "practice.js"),
  bundle: true, minify: true, jsx: "automatic", platform: "browser",
  format: "iife", globalName: "Trail", define: { "process.env.NODE_ENV": '"production"' },
});
copyFileSync(join(process.cwd(), "src/app/(app)/learn/learn.css"), join(OUT, "learn.css"));

const font = join(process.cwd(), "node_modules", "@fontsource-variable", "nunito");
copyFileSync(join(font, "files", "nunito-latin-wght-normal.woff2"), join(OUT, "nunito.woff2"));
copyFileSync(join(font, "LICENSE"), join(OUT, "nunito-LICENSE.txt"));
const theme = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const tokens = theme.match(/--(?:color|radius|shadow|ease)-[\w-]+:[^;]+;/g)?.join("\n");
if (!tokens) throw new Error("Cloudbreak theme tokens are missing");

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Include only the fields the offline course renders.
const lessons = LESSONS.map((l) => ({
  title: l.title, art: l.art, activity: l.activity,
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
<link rel="stylesheet" href="learn.css">
<script src="practice.js"></script>
<style>
  @font-face { font-family: Nunito; font-weight: 200 1000; src: url("nunito.woff2") format("woff2"); }
  :root { ${tokens} }
  * { box-sizing: border-box; }
  html { scroll-padding-top: calc(4rem + env(safe-area-inset-top)); }
  body { font: 500 1rem/1.5 Nunito, system-ui, sans-serif; background:var(--color-cloud); color:var(--color-ink);
    max-width:36rem; margin:auto; padding:0 1rem calc(2rem + env(safe-area-inset-bottom)); }
  h1,h2 { line-height:1.2; font-weight:900; letter-spacing:-.025em; }
  h1 { font-size:1.875rem; margin:0 0 .5rem; }
  h2 { font-size:1.25rem; margin:1.5rem 0 .75rem; }
  .muted { color:var(--color-ink-soft); }
  header,.top,.crisis { display:flex; align-items:center; justify-content:space-between; gap:.75rem; }
  header { z-index:10; background:white; position:sticky; top:0; margin:0 -1rem 1.5rem; font-size:1.25rem; font-weight:900;
    padding:calc(.5rem + env(safe-area-inset-top)) 1rem .5rem; }
  header a { padding:.75rem 0; color:var(--color-coral-dark); font-size:.875rem; }
  .top img { width:4.5rem; }
  button { font:inherit; font-weight:800; color:var(--color-ink); background:white; border:0; border-radius:var(--radius-control);
    padding:.75rem 1rem; cursor:pointer; }
  @media (prefers-reduced-motion:no-preference) {
    button { transition:transform 120ms var(--ease-press); }
    button:active { transform:scale(.97); }
  }
  .primary { background:var(--color-ink); color:white; box-shadow:var(--shadow-lift); width:100%; }
  .ghost, .src a { color:var(--color-sky-dark); }
  .card { background:white; border-radius:var(--radius-card); padding:1rem; box-shadow:var(--shadow-paper); margin-bottom:.75rem; }
  .ring { width:min(14rem,100%); aspect-ratio:1; margin:auto; border-radius:50%; border:.875rem solid var(--color-brand);
    display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .ring img { width:5rem; }
  .ring b { font-size:2.25rem; font-weight:900; font-variant-numeric:tabular-nums; }
  .crisis { background:var(--color-coral-soft); color:var(--color-ink); text-decoration:none; border-radius:var(--radius-control); padding:1rem; margin-bottom:.5rem; }
  .crisis span { font-weight:800; }
  .lesson-btn,.opt { display:block; width:100%; text-align:left; margin:.5rem 0; }
  .opt { border:2px solid var(--color-line); }
  .opt.right { border-color:var(--color-grass); background:var(--color-grass-soft); }
  .opt.wrong { border-color:var(--color-coral); background:var(--color-coral-soft); }
  .hidden { display:none; }
  #player { min-height:calc(100dvh - 4rem - env(safe-area-inset-top)); }
  #player button:focus-visible { outline: 3px solid var(--color-sky-dark); outline-offset:2px; }
  .trail-practice { --text-base:1rem; --text-lg:1.125rem; --text-xl:1.25rem; --text-2xl:1.5rem; }
  .trail-practice h2, .trail-practice p { margin:0; }
  .trail-practice .space-y-2 > * + * { margin-top:.5rem; }
  .trail-practice select { font:inherit; }
  .trail-practice .block { display:block; }
  .trail-practice .mx-auto { margin-inline:auto; }
  .trail-practice input { height:2.75rem; accent-color:var(--color-sky-dark); }
  .trail-practice .trail-link { padding:0; }
  .activity-art { display:block; position:relative; overflow:hidden; }
  .activity-art > span { position:absolute; top:50%; left:50%; min-width:100%; min-height:100%; aspect-ratio:1.5; transform:translate(-50%, -50%); }
  .offline-cover { position:relative; width:100%; display:block; aspect-ratio:1.8; border-radius:var(--radius-control); overflow:hidden; margin-bottom:1rem; }
  .offline-cover > span { position:absolute; inset:-10% 0 auto; height:120%; }
</style>
</head>
<body>
  <header>cloudbreak <a href="#help">Get real help</a></header>
  <div class="top"><img src="breaky.webp" alt=""><div><h1>You're offline</h1><p class="muted" style="margin:0">Breaky's still here. Lessons and SOS work without signal.</p></div></div>
  <p><button class="ghost" id="retry">Try to reconnect</button></p>

  <h2>Craving SOS</h2>
  <div class="card" style="text-align:center">
    <div class="ring"><img src="breaky.webp" alt=""><b id="clock" role="timer">5:00</b></div>
    <p id="cue" role="status" class="muted">Tap start, then breathe in for 4 and out for 6.</p>
    <button class="primary" id="sos">Start 5-minute timer</button>
  </div>
  <p>Try drinking cold water or texting a friend you trust.</p>
  <h2 id="help">If you're not safe right now</h2>
  ${crisis}

  <h2>Lessons</h2>
  <div id="list"></div>
  <div id="player" class="hidden"></div>

<script>
const LIVE = ${JSON.stringify(`${LIVE_URL}/${START_PATH}`)};
const LESSONS = ${JSON.stringify(lessons)};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

document.getElementById("retry").onclick = () => { location.href = LIVE; };

// SOS timer + breathing (in 4s, out 6s)
let left = 300, timer = null, deadline = 0;
const clock = document.getElementById("clock"), cue = document.getElementById("cue"), sos = document.getElementById("sos");
function tick() {
  if (!timer) return;
  left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  clock.textContent = Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0");
  if (!left) {
    clearInterval(timer); timer = null;
    cue.textContent = "You did it!"; sos.textContent = "Start again";
    return;
  }
  const next = (300 - left) % 10 < 4 ? "Breathe in" : "Breathe out";
  if (cue.textContent !== next) cue.textContent = next;
}
document.addEventListener("visibilitychange", tick);
sos.onclick = () => {
  if (timer) {
    tick();
    if (!timer) return;
    clearInterval(timer); timer = null;
    sos.textContent = "Resume"; cue.textContent = "Paused"; return;
  }
  deadline = Date.now() + (left || 300) * 1000;
  timer = setInterval(tick, 1000);
  tick(); sos.textContent = "Pause";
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
  const steps = [...l.cards.map((c) => ({ card: c })), { practice: true }, ...l.quiz.map((q) => ({ q })), { done: true }];
  function render() {
    Trail.clear();
    const s = steps[step];
    let h = '<button class="ghost" id="back">All lessons</button><p class="muted">Lesson ' + (i + 1) + " · " + (step + 1) + " of " + steps.length + "</p>";
    if (s.card) h += '<div class="card">' + (step === 0 ? '<div id="cover"></div>' : '') + '<h2 style="margin-top:0">' + esc(s.card.title) + "</h2><p>" + esc(s.card.body) + '</p></div><button class="primary" id="next">Next</button>';
    else if (s.practice) h += '<div class="card" id="practice"></div><button class="primary" id="next">Start quiz</button>';
    else if (s.q) {
      h += '<div class="card"><b>' + esc(s.q.q) + "</b>" + s.q.options.map((o, k) => '<button class="opt" data-k="' + k + '">' + esc(o) + "</button>").join("") + '<p id="why" class="muted"></p></div><button class="primary hidden" id="next">Next</button>';
    } else {
      h += '<div class="card"><h2 style="margin-top:0">Lesson done</h2><p class="muted">Offline practice doesn’t save XP. Complete the lesson online to earn XP.</p></div><div class="card src"><b>Sources</b>' +
        l.citations.map((c) => '<p><a href="' + esc(c.url) + '">' + esc(c.title) + "</a><br><span class=muted>" + esc(c.org) + "</span></p>").join("") + "</div>";
    }
    player.innerHTML = h; player.scrollIntoView({block: "start"});
    if (step === 0) Trail.cover(document.getElementById("cover"), l.art);
    if (s.practice) Trail.practice(document.getElementById("practice"), l.activity, l.art);
    document.getElementById("back").focus({preventScroll:true});
    document.getElementById("back").onclick = () => { Trail.clear(); player.classList.add("hidden"); list.classList.remove("hidden"); list.children[i].focus(); };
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
// iOS checks that appStartPath exists in the local bundle even with a remote server URL.
mkdirSync(join(OUT, START_PATH), { recursive: true });
for (const folder of [OUT, join(OUT, START_PATH)]) {
  writeFileSync(
    join(folder, "index.html"),
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/offline.html"></head><body></body></html>\n`,
  );
}
console.log(`native-shell/ written with ${lessons.length} offline lessons and /${START_PATH} launch path`);
