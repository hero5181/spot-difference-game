// Twin Lanterns — game state, input, timer and canvas painting.
// Rules: click either picture where the twins differ. A find scores
// 200 + combo bonus; a wrong click costs 5 seconds and 50 points and
// breaks the combo; a hint rings one hiding difference for 100 points
// and no time. Clear all five scenes for a final grade.

import { LEVELS } from './scenes.js';
import { buildDrawList, layoutButtons, PANELS, W, H } from './draw.js';
import { freshState, stagedState } from './shots.js';
import { sfx, setMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');
let state = (shot && stagedState(shot, seed)) || freshState(0, seed);
if (!shot) state.phase = 'title';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
addEventListener('resize', resize);
resize();

function announce() {
  const left = state.scene.diffs.length - state.found.length;
  status.textContent = `${state.scene.level.name}: ${state.found.length} found, ${left} left. ${state.message}`;
}

function startLevel(idx, keepScore) {
  const score = keepScore ? state.score : 0;
  const results = keepScore ? state.levelResults : [];
  const bestCombo = keepScore ? state.bestCombo : 0;
  const muted = state.muted;
  state = freshState(idx, seed);
  state.score = score;
  state.scoreAtLevelStart = score;
  state.levelResults = results;
  state.bestCombo = bestCombo;
  state.muted = muted;
  announce();
}

// Restarting a scene hands back the points earned inside it, so a scene
// can never be farmed by finding, restarting and re-finding.
function restartLevel() {
  if (!['play', 'paused', 'gameover'].includes(state.phase)) return;
  state.score = state.scoreAtLevelStart;
  startLevel(state.levelIdx, true);
}

function levelCleared() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  const flawless = state.mistakes === 0 && state.hintsUsed === 0;
  if (flawless) state.score += 300;
  state.score += timeBonus;
  const stars = flawless ? 3 : state.mistakes + state.hintsUsed <= 2 ? 2 : 1;
  const gained = state.score - state.scoreAtLevelStart;
  state.lastResult = { stars, gained, hintsUsed: state.hintsUsed };
  state.levelResults[state.levelIdx] = { stars, gained };
  state.phase = 'levelclear';
  state.message = flawless
    ? `Flawless! +300 bonus and +${timeBonus} for time left.`
    : `Scene cleared. +${timeBonus} for time left.`;
  sfx.clear();
  announce();
}

function guess(x, y) {
  if (state.phase !== 'play') return;
  const hit = state.scene.diffs
    .filter((d) => !state.found.includes(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 12)
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  if (hit) {
    state.found.push(hit.id);
    state.foundAt[hit.id] = state.now;
    if (state.hintDiffId === hit.id) state.hintDiffId = null;
    state.combo += 1;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 200 + (state.combo - 1) * 25;
    state.score += gained;
    const left = state.scene.diffs.length - state.found.length;
    state.message = left === 0
      ? `${hit.label} — that was the last one!`
      : `${hit.label}. +${gained} · ${left} still hiding.`;
    sfx.found(state.combo);
    if (left === 0) levelCleared();
  } else if (state.scene.diffs.some((d) => state.found.includes(d.id) &&
      Math.hypot(d.x - x, d.y - y) <= d.r + 12)) {
    state.message = 'Already circled — keep hunting.';
  } else {
    state.mistakes += 1;
    state.combo = 0;
    state.score = Math.max(0, state.score - 50);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrong = { x, y, until: state.now + 0.7 };
    state.message = 'Nothing differs there. −5 seconds, combo broken.';
    sfx.wrong();
    if (state.timeLeft <= 0) gameOver();
  }
  announce();
}

function gameOver() {
  state.phase = 'gameover';
  state.message = 'Time up — the remaining differences stay hidden.';
  sfx.over();
  announce();
}

function useHint() {
  if (state.phase !== 'play') return;
  if (state.hintDiffId != null && state.now < state.hintUntil &&
      !state.found.includes(state.hintDiffId)) {
    state.message = 'A hint is already lit — look inside the golden ring.';
    return;
  }
  if (state.hintsLeft <= 0) { state.message = 'No hints left in this scene.'; return; }
  const hiding = state.scene.diffs.filter((d) => !state.found.includes(d.id));
  if (!hiding.length) return;
  const target = hiding[Math.floor(Math.random() * hiding.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 100);
  state.hintDiffId = target.id;
  state.hintUntil = state.now + 3;
  state.message = 'Hint lit: one difference is inside the golden ring. −100 points.';
  sfx.hint();
  announce();
}

function act(id) {
  sfx.click();
  if (id.startsWith('level')) startLevel(Number(id.slice(5)), false);
  else if (id === 'hint') useHint();
  else if (id === 'pause') {
    if (state.phase === 'play') state.phase = 'paused';
    else if (state.phase === 'paused') state.phase = 'play';
  } else if (id === 'restart') restartLevel();
  else if (id === 'sound') { state.muted = !state.muted; setMuted(state.muted); }
  else if (id === 'menu') { state.phase = 'title'; }
  else if (id === 'next') {
    const firstMissing = LEVELS.findIndex((_, i) => !state.levelResults[i]);
    if (state.levelIdx >= LEVELS.length - 1 && firstMissing !== -1) {
      startLevel(firstMissing, true);
      state.message = `Scene ${firstMissing + 1} is still unsolved — the grade waits for all five.`;
    } else if (state.levelIdx >= LEVELS.length - 1) {
      const totalStars = state.levelResults.reduce((n, r) => n + (r?.stars || 0), 0);
      state.grade = totalStars >= 14 ? 'S' : totalStars >= 11 ? 'A' : totalStars >= 8 ? 'B' : 'C';
      state.phase = 'victory';
      state.message = `Festival complete — grade ${state.grade}, score ${state.score}.`;
      sfx.clear();
    } else startLevel(state.levelIdx + 1, true);
  } else if (id === 'again') startLevel(0, false);
  announce();
}

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toGame(ev);
  const btn = layoutButtons(state).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { act(btn.id); return; }
  for (const panel of PANELS) {
    if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
      state.cursor = { x: x - panel.x, y: y - panel.y, show: false };
      guess(x - panel.x, y - panel.y);
      return;
    }
  }
});

addEventListener('keydown', (ev) => {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const k = ev.key.toLowerCase();
  const isMove = ['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k);
  if (ev.repeat && !isMove) return;
  const step = ev.shiftKey ? 6 : 22;
  const move = { arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step] }[k];
  if (move && state.phase === 'play') {
    ev.preventDefault();
    state.cursor.show = true;
    state.cursor.x = Math.min(600, Math.max(0, state.cursor.x + move[0]));
    state.cursor.y = Math.min(580, Math.max(0, state.cursor.y + move[1]));
  } else if ((k === 'enter' || k === ' ') && state.phase === 'play') {
    ev.preventDefault();
    state.cursor.show = true;
    guess(state.cursor.x, state.cursor.y);
  } else if (k === 'h') useHint();
  else if (k === 'p' || k === 'escape') act('pause');
  else if (k === 'r') act('restart');
  else if (k === 'm') act('sound');
  else if (k === 'n' && state.phase === 'levelclear') act('next');
  else if (/^[1-5]$/.test(k) && state.phase === 'title') act(`level${Number(k) - 1}`);
});

// ---- painting the draw list ---------------------------------------------
function paint(prims) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0a0f1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  for (const pr of prims) {
    ctx.save();
    ctx.globalAlpha = pr.alpha ?? 1;
    if (pr.clip) {
      ctx.beginPath();
      ctx.rect(pr.clip[0], pr.clip[1], pr.clip[2], pr.clip[3]);
      ctx.clip();
    }
    ctx.beginPath();
    if (pr.t === 'gradient') {
      const grad = ctx.createLinearGradient(0, pr.y, 0, pr.y + pr.h);
      for (const [at, col] of pr.stops) grad.addColorStop(at, col);
      ctx.fillStyle = grad;
      ctx.fillRect(pr.x, pr.y, pr.w, pr.h);
      ctx.restore();
      continue;
    } else if (pr.t === 'rect') {
      if (pr.r) ctx.roundRect(pr.x, pr.y, pr.w, pr.h, pr.r);
      else ctx.rect(pr.x, pr.y, pr.w, pr.h);
    } else if (pr.t === 'circle' || pr.t === 'ring') ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
    else if (pr.t === 'ellipse') ctx.ellipse(pr.x, pr.y, pr.rx, pr.ry, pr.rot || 0, 0, Math.PI * 2);
    else if (pr.t === 'poly' || pr.t === 'line') {
      pr.pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (pr.t === 'poly') ctx.closePath();
    } else if (pr.t === 'text') {
      ctx.font = `${pr.bold === false ? 400 : 700} ${pr.size}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = pr.align || 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pr.fill;
      ctx.fillText(pr.s, pr.x, pr.y);
      ctx.restore();
      continue;
    }
    if (pr.fill) { ctx.fillStyle = pr.fill; ctx.fill(); }
    if (pr.stroke) {
      ctx.strokeStyle = pr.stroke;
      ctx.lineWidth = pr.sw || 2;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }
}

let last = performance.now();
let lastTickSecond = -1;
function frame(t) {
  const dt = Math.min(0.1, (t - last) / 1000);
  last = t;
  if (!shot) {
    if (state.phase !== 'paused') state.now += dt;
    if (state.phase === 'play') {
      state.elapsed += dt;
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== lastTickSecond) { lastTickSecond = sec; sfx.tick(); }
      if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
    }
  }
  paint(buildDrawList(state));
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
