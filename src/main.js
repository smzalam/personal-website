import './style.css';
import { sports, sportIds } from './sports.js';

const root = document.documentElement;
root.classList.add('js');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Data ---------- */

const jobs = [
  { slug: 'cfia', co: 'CFIA', full: 'Canadian Food Inspection Agency', role: 'Data Systems Developer', when: 'Sep 2022 – Dec 2023', yr: '2022–23', x: 110, y: 300, lx: 0, ly: 42, did: 'Sped up a model-management reporting framework and built ingestion for 50K+ XML records.', stat: '24h → 2h', sub: 'report generation' },
  { slug: 'genellipse', co: 'Genellipse', full: 'Genellipse', role: 'Software Engineering Intern', when: 'May – Aug 2024', yr: '2024', x: 215, y: 120, lx: 0, ly: -28, did: 'Rebuilt the company site with code splitting and lazy loading, and deployed ML anomaly detection on AWS Lambda.', stat: '', sub: '' },
  { slug: 'niahealth', co: 'NiaHealth', full: 'NiaHealth', role: 'Software Engineering Intern', when: 'Jan – Apr 2025', yr: '2025', x: 300, y: 310, lx: 0, ly: 42, did: 'Built an LLM pipeline extracting medical PDF data into SQL, and async ingestion for wearable data from 25+ formats.', stat: '70%', sub: 'less manual review' },
  { slug: 'kenna', co: 'Kenna', full: 'Kenna', role: 'Software Engineering Intern', when: 'Jan – Apr 2026', yr: 'Winter 2026', x: 410, y: 110, lx: 0, ly: -28, did: 'Re-architected a monolithic batch engine into modular stored procedures and stateless services.', stat: '6.7×', sub: 'faster batch runs' },
  { slug: 'geotab', co: 'Geotab', full: 'Geotab', role: 'Software Engineering Intern', when: 'Sep – Dec 2026', yr: 'Fall 2026', x: 500, y: 250, lx: -10, ly: 44, did: 'Owned a notification pipeline into BigQuery from design to production, and bounded a hot telematics lookup.', stat: '98%', sub: 'fewer database reads' },
];

/* ---------- Helpers ---------- */

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function tween(ms, onFrame, ease = easeInOut) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      onFrame(ease(t));
      t < 1 ? requestAnimationFrame(step) : resolve();
    };
    requestAnimationFrame(step);
  });
}

/* ---------- Match report rows ---------- */

$('rows').innerHTML = jobs
  .slice()
  .reverse()
  .map(
    (j, i) => `
  <article id="job-${j.slug}" data-reveal style="--d:${i * 70}ms"
    class="-mx-3 grid scroll-mt-24 grid-cols-1 items-baseline gap-2 rounded-lg border-t border-line px-3 py-6 target:animate-flash md:grid-cols-[3fr_6fr_3fr] md:gap-6">
    <div>
      <h3 class="text-[28px]">${j.full}</h3>
      <span class="mt-1 block text-[15px] text-soft">${j.role}<br>${j.when}</span>
    </div>
    <p>${j.did}</p>
    <div class="font-display text-[44px] font-bold leading-none text-accent md:text-right">
      ${j.stat ? `<span data-count>${j.stat}</span><small class="mt-1.5 block font-sans text-sm font-medium leading-snug text-soft">${j.sub}</small>` : ''}
    </div>
  </article>`
  )
  .join('');

/* ---------- Tactics board ---------- */

const board = $('board');
const ball = $('ball');
const splash = $('splash');
const fulltime = $('fulltime');
const target = $('target');

// Rebuilt for each sport.
let sport;
let passEls = [];
let maskEls = [];
let playerEls = [];
let lens = [];
let placed = jobs; // jobs with this sport's player positions applied

const setBall = (x, y) => ball.setAttribute('transform', `translate(${x} ${y})`);
const reveal = (i, t) => (maskEls[i].style.strokeDashoffset = (lens[i] + 1) * (1 - t));

// A gentle arc from a to b (default pass shape). bend > 0 bows upward.
function arc([x1, y1], [x2, y2], bend = 26) {
  return `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - bend} ${x2} ${y2}`;
}

// A zigzag from a to b: the usual whiteboard mark for a dribble. It ends in a
// short straight tail so the arrowhead lines up with the direction of travel.
function zigzag([x1, y1], [x2, y2], amp = 6, wave = 14, tail = 22) {
  const full = Math.hypot(x2 - x1, y2 - y1);
  const k0 = Math.max(0, (full - tail) / full);
  const dx = (x2 - x1) * k0;
  const dy = (y2 - y1) * k0;
  const len = Math.hypot(dx, dy);
  const n = Math.max(2, Math.round(len / (wave / 2)));
  const [nx, ny] = [-dy / len, dx / len];
  let d = `M${x1} ${y1}`;
  for (let k = 1; k < n; k++) {
    const t = k / n;
    const o = k % 2 ? amp : -amp;
    d += ` L${(x1 + dx * t + nx * o).toFixed(1)} ${(y1 + dy * t + ny * o).toFixed(1)}`;
  }
  return `${d} L${(x1 + dx).toFixed(1)} ${(y1 + dy).toFixed(1)} L${x2} ${y2}`;
}

// Each sport's route: steps from player 1 to the goal. A step's `to` is a player
// index, 'goal', or an [x, y] spot where no player stands (e.g. the end of a drive).
// kind: 'pass' (dashed), 'dribble' (zigzag), 'shot' (solid). `d` overrides the shape.
let steps = [];

function buildSteps() {
  const route = sport.route || [{ to: 1 }, { to: 2 }, { to: 3 }, { to: 4 }, { to: 'goal' }];
  const pointOf = (to) =>
    to === 'goal' ? [sport.goal.x, sport.goal.y] : Array.isArray(to) ? to : [placed[to].x, placed[to].y];
  let from = [placed[0].x, placed[0].y];
  return route.map((s) => {
    const to = pointOf(s.to);
    const kind = s.kind || 'pass';
    const d = s.d || (kind === 'dribble' ? zigzag(from, to) : kind === 'shot' ? arc(from, to, s.bend ?? 0) : arc(from, to, s.bend));
    from = to;
    return { ...s, kind, d, player: typeof s.to === 'number' ? s.to : null };
  });
}

const strokeFor = {
  pass: 'stroke-width="3" stroke-dasharray="2 8"',
  dribble: 'stroke-width="2.5" stroke-linejoin="round"',
  shot: 'stroke-width="3.5"',
};

function drawBoard() {
  const { goal } = sport;
  placed = jobs.map((j, i) => ({ ...j, ...(sport.players?.[i] || {}) }));
  steps = buildSteps();
  const segs = steps.map((s) => s.d);

  $('bt').textContent = sport.title;
  $('field').innerHTML = sport.field;
  target.innerHTML = sport.target;
  target.classList.toggle('late', !!sport.lateTarget);
  splash.setAttribute('cx', goal.x);
  splash.setAttribute('cy', goal.y);
  fulltime.setAttribute('x', sport.fulltime.x);
  fulltime.setAttribute('y', sport.fulltime.y);

  // Each pass is dashed; a solid stroke in a mask "draws" it on.
  $('moves').innerHTML =
    `<defs>
      <marker id="ah" viewBox="0 0 10 10" refX="16" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <path d="M0 0L10 5L0 10z" class="sv-pass-fill"/>
      </marker>
      ${segs
        .map(
          (d, i) => `<mask id="pm${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="420">
            <path class="pass-mask" d="${d}" stroke="#fff" stroke-width="28" fill="none"/>
          </mask>`
        )
        .join('')}
    </defs>` +
    segs
      .map(
        (d, i) =>
          `<path class="pass sv-pass ${steps[i].kind}" d="${d}" mask="url(#pm${i})" ${strokeFor[steps[i].kind]} fill="none" stroke-linecap="round" marker-end="url(#ah)"/>`
      )
      .join('');

  $('players').innerHTML = placed
    .map(
      (j, i) => `
    <a class="player" href="#job-${j.slug}" aria-label="${j.full}, ${j.yr}">
      <circle class="ring sv-pass" cx="${j.x}" cy="${j.y}" r="17" fill="none" stroke-width="3"/>
      <g class="disc">
        <circle class="body sv-disc" cx="${j.x}" cy="${j.y}" r="17"/>
        <text class="num sv-disc-ink" x="${j.x}" y="${j.y + 6}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="18">${i + 1}</text>
      </g>
      <text class="lbl sv-ink" x="${j.x + j.lx}" y="${j.y + j.ly}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="20">${j.co}</text>
      <text class="lbl sv-soft" x="${j.x + j.lx}" y="${j.y + j.ly + (j.ly > 0 ? 18 : -20)}" text-anchor="middle" font-family="Barlow,sans-serif" font-size="13">${j.yr}</text>
    </a>`
    )
    .join('');

  passEls = [...board.querySelectorAll('.pass')];
  maskEls = [...board.querySelectorAll('.pass-mask')];
  playerEls = [...board.querySelectorAll('.player')];
  lens = passEls.map((p) => p.getTotalLength());
  // Solid mask stroke, dashed to its own length so dashoffset can reveal it.
  maskEls.forEach((m, i) => (m.style.strokeDasharray = `${lens[i] + 1} ${lens[i] + 1}`));
}

let runId = 0;

function showFinal() {
  runId++; // cancels any run in progress
  board.classList.remove('is-playing');
  playerEls.forEach((p) => p.classList.add('on'));
  maskEls.forEach((_, i) => reveal(i, 1));
  setBall(sport.goal.x, sport.goal.y);
  fulltime.classList.add('on');
  if (!reduceMotion) passEls.forEach((p) => p.classList.add('march'));
}

function resetBoard() {
  board.classList.add('is-playing');
  playerEls.forEach((p) => p.classList.remove('on'));
  passEls.forEach((p) => p.classList.remove('march'));
  maskEls.forEach((_, i) => reveal(i, 0));
  fulltime.classList.remove('on');
  target.classList.remove('hit');
  splash.classList.remove('go');
  setBall(placed[0].x, placed[0].y);
}

async function playBoard() {
  const id = ++runId;
  const alive = () => id === runId;
  resetBoard();
  await sleep(250);

  playerEls[0].classList.add('on');
  await sleep(450);

  for (let i = 0; i < passEls.length; i++) {
    if (!alive()) return;
    const path = passEls[i];
    const len = lens[i];
    const pace = steps[i].kind === 'dribble' ? 2.4 : steps[i].kind === 'shot' ? 1.1 : 1.4;
    await tween(380 + len * pace, (t) => {
      if (!alive()) return;
      reveal(i, t);
      const p = path.getPointAtLength(len * t);
      setBall(p.x, p.y);
    });
    if (!alive()) return;
    const p = steps[i].player;
    if (p != null) playerEls[p].classList.add('on');
    await sleep(p != null ? 220 : 120);
  }
  if (!alive()) return;
  target.classList.add('hit');
  splash.classList.add('go');
  showFinal();
}

/* ---------- "Off the clock" diagram ---------- */

const mini = $('mini');

function drawMini() {
  const m = sport.mini;
  const replayEntrance = mini.classList.contains('is-in') && !reduceMotion;
  if (replayEntrance) mini.classList.remove('is-in');
  mini.setAttribute('aria-label', m.aria);
  mini.innerHTML = `
    ${m.field}
    <g class="runs sv-pass" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="2 7">
      ${m.runs.map((d) => `<path d="${d}"/>`).join('')}
    </g>
    <g class="sv-pass-fill">
      ${m.players.map((p) => `<circle class="presser" style="--dx:${p.dx}px;--dy:${p.dy}px" cx="${p.x}" cy="${p.y}" r="9"/>`).join('')}
    </g>
    ${
      m.carrier
        ? `<circle class="ball-pulse" cx="${m.carrier.x}" cy="${m.carrier.y}" r="10" fill="none" style="stroke:var(--disc)" stroke-width="2"/>
           <circle cx="${m.carrier.x}" cy="${m.carrier.y}" r="10" class="sv-disc"/>`
        : `<circle class="ball-pulse sv-pass" cx="${m.ball.x}" cy="${m.ball.y}" r="6" fill="none" stroke-width="2"/>`
    }
    <circle cx="${m.ball.x}" cy="${m.ball.y}" r="4" class="sv-ball" stroke-width="1"/>`;

  // Replay the entrance if it had already been revealed.
  if (replayEntrance) {
    mini.getBoundingClientRect();
    requestAnimationFrame(() => mini.classList.add('is-in'));
  }
}

/* ---------- Sport switcher ---------- */

const switcher = $('sport-switch');
switcher.innerHTML = sportIds
  .map(
    (id) => `<button type="button" data-pick="${id}" aria-pressed="false" title="${sports[id].label}" aria-label="${sports[id].label} theme"
      class="grid size-8 cursor-pointer place-items-center rounded-full text-[17px] leading-none sm:size-9 sm:text-[19px] transition duration-200 hover:scale-110 hover:bg-chalk/15 aria-pressed:bg-chalk aria-pressed:shadow-md aria-pressed:hover:bg-chalk">${sports[id].emoji}</button>`
  )
  .join('');

let boardStarted = false;

function applySport(id) {
  sport = sports[id];
  root.dataset.sport = id;
  try {
    localStorage.setItem('sport', id);
  } catch {}
  switcher.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pick === id));
  $('report-title').textContent = sport.report;
  $('board-caption').textContent = sport.caption;
  drawBoard();
  drawMini();
  if (reduceMotion) showFinal();
  else if (boardStarted) playBoard();
  else resetBoard();
}

switcher.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-pick]');
  if (!btn || sports[btn.dataset.pick] === sport) return;
  const id = btn.dataset.pick;
  // Keep ?sport= in the address bar so a themed link can be shared.
  const url = new URL(location.href);
  url.searchParams.set('sport', id);
  history.replaceState(null, '', url);
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(() => applySport(id));
  else applySport(id);
});

const fromUrl = new URLSearchParams(location.search).get('sport');
let saved = null;
try {
  saved = localStorage.getItem('sport');
} catch {}
applySport([fromUrl, saved].find((s) => sports[s]) || 'football');

/* ---------- Start the board when it's on screen ---------- */

const replay = $('replay');
if (reduceMotion) {
  replay.hidden = true;
} else {
  const io = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        io.disconnect();
        boardStarted = true;
        playBoard();
      }
    },
    { threshold: 0.35 }
  );
  io.observe(board);
  replay.addEventListener('click', playBoard);
}

/* ---------- Count-up stats ---------- */

function countUp(el) {
  const m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(\D*)$/);
  if (!m || reduceMotion) return; // e.g. "24h → 2h" stays as written
  const value = parseFloat(m[1]);
  const decimals = (m[1].split('.')[1] || '').length;
  tween(1200, (t) => (el.textContent = (value * t).toFixed(decimals) + m[2]), easeOut);
}

/* ---------- Scroll reveal ---------- */

const revealIO = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      e.target.querySelectorAll('[data-count]').forEach(countUp);
      revealIO.unobserve(e.target);
    }
  },
  { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
);
document.querySelectorAll('[data-reveal]').forEach((el) =>
  reduceMotion ? el.classList.add('is-in') : revealIO.observe(el)
);

/* ---------- Sticky nav: shadow on scroll + current section ---------- */

const nav = $('nav');
const onScroll = () => (nav.dataset.scrolled = scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
const spyIO = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => a.setAttribute('aria-current', a.hash === `#${e.target.id}`));
    }
  },
  { rootMargin: '-45% 0px -50% 0px' }
);
document.querySelectorAll('header, section[id]').forEach((s) => spyIO.observe(s));
