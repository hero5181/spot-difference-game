// All rendering as a draw list: buildDrawList(state) returns plain
// primitives (rects, circles, polygons, lines, text) in a 1280x800 space.
// The browser paints them on canvas; the screenshot tool paints the same
// list with PIL, so screenshots are renders of the game's own code.

import { PICTURE_W, PICTURE_H, LEVELS, twinObject, originalObject } from './scenes.js';

export const W = 1280;
export const H = 800;
export const PANEL_Y = 104;
export const PANELS = [
  { x: 20, y: PANEL_Y, w: PICTURE_W, h: PICTURE_H, label: 'ORIGINAL' },
  { x: 660, y: PANEL_Y, w: PICTURE_W, h: PICTURE_H, label: 'THE TWIN' },
];

const INK = '#f5ead2';
const MUTED = '#aebdd1';
const PANEL = '#16233c';
const EDGE = '#33507a';
const GOLD = '#ffd166';
const GREEN = '#37e08b';
const RED = '#ff5d5d';
const OUTLINE = '#1d2433';

export function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---- primitive helpers -------------------------------------------------
const rect = (x, y, w, h, fill, o = {}) => ({ t: 'rect', x, y, w, h, fill, ...o });
const circ = (x, y, r, fill, o = {}) => ({ t: 'circle', x, y, r, fill, ...o });
const ell = (x, y, rx, ry, fill, o = {}) => ({ t: 'ellipse', x, y, rx, ry, fill, ...o });
const poly = (pts, fill, o = {}) => ({ t: 'poly', pts, fill, ...o });
const line = (pts, stroke, sw = 3, o = {}) => ({ t: 'line', pts, stroke, sw, ...o });
const ring = (x, y, r, stroke, sw = 4, o = {}) => ({ t: 'ring', x, y, r, stroke, sw, ...o });
const text = (s, x, y, size, fill = INK, o = {}) =>
  ({ t: 'text', s: String(s), x, y, size, fill, align: 'left', bold: true, ...o });

function starPts(cx, cy, r, rot = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  return pts;
}

// ---- object art (local coords, roughly -34..34) -------------------------
export function objectArt(o) {
  const c = o.color, a = o.accent, p = [];
  const ol = { stroke: OUTLINE, sw: 2 };
  switch (o.kind) {
    case 'cloud':
      p.push(ell(0, 4, 34, 15, '#ffffff'), ell(-16, -4, 20, 14, '#ffffff'),
        ell(14, -8, 22, 16, '#ffffff'), ell(0, 10, 30, 10, c),
        ell(-14, 6, 14, 8, c, { alpha: 0.55 }));
      break;
    case 'gull': {
      const wing = (dir) => {
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          pts.push([dir * (4 + t * 26), -2 - Math.sin(t * Math.PI * 0.72) * 13 + t * 6]);
        }
        return line(pts, c, 5);
      };
      p.push(wing(-1), wing(1), ell(0, 2, 11, 7, '#ffffff'),
        circ(9, -3, 6, '#ffffff'), poly([[14, -4], [24, -1], [14, 2]], '#f2a541'),
        circ(10, -4, 1.8, OUTLINE), poly([[-10, 1], [-22, -3], [-20, 6]], '#dfe7f2'));
      break;
    }
    case 'lighthouse':
      p.push(poly([[-13, 34], [-8, -26], [8, -26], [13, 34]], '#f4f1de', ol),
        poly([[-11, 12], [11, 12], [12, 24], [-12, 24]], c),
        poly([[-9, -12], [9, -12], [10, 0], [-10, 0]], c),
        rect(-9, -38, 18, 13, GOLD, ol), poly([[-12, -38], [0, -50], [12, -38]], c, ol),
        rect(-4, 20, 8, 14, OUTLINE));
      break;
    case 'house':
      p.push(rect(-24, -2, 48, 36, '#f4f1de', ol),
        poly([[-30, -2], [0, -30], [30, -2]], c, ol),
        rect(-6, 12, 12, 22, '#7a4a2b', ol), rect(-19, 6, 10, 10, GOLD, ol),
        rect(10, 6, 10, 10, GOLD, ol), rect(14, -26, 8, 16, '#9a8c7a', ol));
      break;
    case 'flag':
      p.push(line([[0, 34], [0, -34]], '#e8e2d0', 4),
        poly([[0, -34], [32, -24], [0, -13]], c, ol), circ(0, -36, 4, GOLD));
      break;
    case 'lantern':
      p.push(line([[0, -38], [0, -24]], OUTLINE, 3), ell(0, 2, 20, 26, c, ol),
        ell(0, 2, 11, 25, a), rect(-9, -27, 18, 6, GOLD, ol),
        rect(-9, 25, 18, 6, GOLD, ol), line([[0, 31], [0, 40]], GOLD, 3),
        circ(0, 2, 6, '#fff3c4'));
      break;
    case 'boat':
      p.push(poly([[-34, 12], [34, 12], [24, 30], [-22, 30]], c, ol),
        line([[0, 12], [0, -34]], '#7a4a2b', 4),
        poly([[2, -34], [2, 8], [28, 8]], '#ffffff', ol),
        poly([[-2, -26], [-2, 8], [-22, 8]], a, ol),
        circ(-14, 20, 4, '#ffffff'), circ(2, 20, 4, '#ffffff'), circ(18, 20, 4, '#ffffff'));
      break;
    case 'buoy':
      p.push(poly([[-16, 22], [16, 22], [8, -8], [-8, -8]], c, ol),
        rect(-12, 2, 24, 8, '#ffffff'), circ(0, -16, 7, GOLD, ol),
        ell(0, 28, 24, 6, '#ffffff', { alpha: 0.5 }));
      break;
    case 'crate':
      p.push(rect(-24, -20, 48, 42, '#c98f4e', ol),
        line([[-24, -20], [24, 22]], '#9a6a34', 4), line([[24, -20], [-24, 22]], '#9a6a34', 4),
        rect(-24, -20, 48, 8, c), circ(0, 1, 6, a, ol));
      break;
    case 'barrel':
      p.push(ell(0, 0, 20, 28, '#a9713d', ol), ell(0, -24, 18, 7, '#c98f4e', ol),
        rect(-20, -10, 40, 6, c), rect(-20, 12, 40, 6, c));
      break;
    case 'cat':
      p.push(ell(0, 14, 20, 16, c, ol), circ(-4, -8, 15, c, ol),
        poly([[-17, -16], [-14, -30], [-5, -19]], c, ol),
        poly([[2, -20], [9, -31], [11, -16]], c, ol),
        circ(-9, -9, 2.6, OUTLINE), circ(2, -9, 2.6, OUTLINE),
        line([[16, 22], [30, 8], [28, -6]], c, 6),
        poly([[-6, -2], [0, -2], [-3, 2]], '#ef476f'));
      break;
    case 'fruit': {
      p.push(poly([[-26, 6], [26, 6], [18, 30], [-18, 30]], '#9a6a34', ol),
        rect(-28, 0, 56, 9, '#c98f4e', ol));
      const spots = [[-17, -6], [0, -12], [17, -6], [-9, -20], [9, -20], [0, -26]];
      for (let i = 0; i < o.count; i++) {
        const [x, y] = spots[i % spots.length];
        p.push(circ(x, y, 9, i % 2 ? a : c, ol), ell(x + 3, y - 9, 5, 3, '#2a9d8f'));
      }
      break;
    }
    case 'flowers': {
      const spots = [[-20, 8], [0, -4], [20, 8], [-11, -16], [12, -15], [0, 16]];
      for (let i = 0; i < o.count; i++) {
        const [x, y] = spots[i % spots.length];
        p.push(line([[x, y + 8], [x, 30]], '#2a7d4f', 3));
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2;
          p.push(circ(x + Math.cos(ang) * 6, y + Math.sin(ang) * 6, 5, i % 2 ? a : c));
        }
        p.push(circ(x, y, 4, GOLD));
      }
      break;
    }
    case 'stars': {
      const spots = [[-22, -8], [2, -20], [24, -4], [-10, 14], [16, 16], [0, 2]];
      for (let i = 0; i < o.count; i++) {
        const [x, y] = spots[i % spots.length];
        p.push(poly(starPts(x, y, i === 5 ? 10 : 8), i % 2 ? '#ffffff' : c));
      }
      break;
    }
    case 'stall': case 'booth':
      p.push(rect(-30, 2, 60, 34, '#8a5a33', ol), rect(-30, 2, 60, 8, a),
        line([[-26, 2], [-26, -22]], '#7a4a2b', 4), line([[26, 2], [26, -22]], '#7a4a2b', 4),
        poly([[-36, -20], [36, -20], [28, -36], [-28, -36]], c, ol));
      for (let i = -2; i <= 2; i++) p.push(circ(i * 13, -20, 7, i % 2 ? '#ffffff' : c, ol));
      p.push(circ(-14, -4, 6, GOLD, ol), circ(0, -6, 6, a, ol), circ(14, -4, 6, GOLD, ol));
      break;
    case 'sign':
      p.push(line([[0, 34], [0, -6]], '#7a4a2b', 5),
        poly([[-26, -30], [18, -30], [30, -19], [18, -8], [-26, -8]], c, ol),
        circ(-12, -19, 5, '#ffffff'), rect(-2, -23, 14, 4, '#ffffff'), rect(-2, -16, 10, 4, '#ffffff'));
      break;
    case 'balloon':
      p.push(ell(0, -14, 22, 27, c, ol), ell(-7, -14, 8, 26, a),
        poly([[-5, 12], [5, 12], [0, 20]], OUTLINE),
        line([[0, 20], [-4, 30], [2, 40]], OUTLINE, 2.5), circ(-8, -26, 5, '#ffffff', { alpha: 0.65 }));
      break;
    case 'pine':
      p.push(rect(-4, 18, 8, 18, '#7a4a2b', ol),
        poly([[-26, 22], [0, -12], [26, 22]], '#1e5c3a', ol),
        poly([[-21, 2], [0, -30], [21, 2]], c, ol),
        poly([[-15, -16], [0, -44], [15, -16]], '#2f9e63', ol),
        circ(-10, 8, 4, a), circ(11, -4, 4, GOLD), circ(0, -24, 4, a));
      break;
    case 'tent':
      p.push(poly([[-36, 30], [0, -30], [36, 30]], c, ol),
        poly([[-13, 30], [0, -6], [13, 30]], '#3b2a20', ol),
        line([[0, -30], [0, -42]], '#e8e2d0', 3), poly([[0, -42], [16, -37], [0, -32]], a, ol),
        line([[-36, 30], [-46, 38]], '#e8e2d0', 2), line([[36, 30], [46, 38]], '#e8e2d0', 2));
      break;
    case 'fire':
      p.push(line([[-24, 28], [22, 16]], '#7a4a2b', 8), line([[24, 28], [-20, 15]], '#8a5a33', 8),
        poly([[-16, 22], [0, -30], [16, 22]], c),
        poly([[-10, 22], [2, -14], [11, 22]], '#ffb703'),
        poly([[-5, 22], [1, 0], [6, 22]], '#fff3c4'),
        circ(-18, -6, 3, GOLD), circ(14, -18, 3, GOLD), circ(4, -34, 2.5, '#ffffff'));
      break;
    case 'log':
      p.push(rect(-30, -8, 58, 20, '#8a5a33', ol), circ(28, 2, 11, '#d9b380', ol),
        ring(28, 2, 6, '#a9713d', 2.5), circ(-14, -12, 6, c, ol), circ(4, -14, 5, a, ol));
      break;
    case 'mushrooms': {
      const spots = [[-20, 12, 13], [4, 4, 17], [24, 14, 11], [-4, 20, 9], [16, -6, 8], [-26, -2, 8]];
      for (let i = 0; i < o.count; i++) {
        const [x, y, r] = spots[i % spots.length];
        p.push(rect(x - 4, y, 8, 16, '#f4f1de', ol),
          poly([[x - r, y + 2], [x, y - r], [x + r, y + 2]], i % 2 ? a : c, ol),
          circ(x - r * 0.35, y - r * 0.3, 2.6, '#ffffff'), circ(x + r * 0.3, y - r * 0.15, 2.2, '#ffffff'));
      }
      break;
    }
    case 'owl':
      p.push(ell(0, 6, 19, 26, c, ol), ell(0, 14, 12, 17, '#f4f1de'),
        poly([[-16, -14], [-10, -28], [-3, -17]], c, ol),
        poly([[16, -14], [10, -28], [3, -17]], c, ol),
        circ(-8, -8, 7, '#ffffff', ol), circ(8, -8, 7, '#ffffff', ol),
        circ(-8, -8, 3, OUTLINE), circ(8, -8, 3, OUTLINE),
        poly([[-4, 0], [4, 0], [0, 6]], '#f2a541'),
        line([[-20, 34], [20, 34]], '#7a4a2b', 5));
      break;
    case 'planet':
      p.push(circ(0, 0, 24, c, ol), ell(0, 4, 38, 10, null, { stroke: a, sw: 5 }),
        circ(-8, -8, 6, a), circ(10, 8, 4.5, '#ffffff', { alpha: 0.7 }),
        circ(-14, 10, 3.5, OUTLINE, { alpha: 0.25 }));
      break;
    case 'rocket':
      p.push(ell(0, -8, 15, 30, '#f4f1de', ol),
        poly([[-15, -22], [0, -46], [15, -22]], c, ol),
        circ(0, -14, 7, '#8ecae6', ol),
        poly([[-14, 8], [-28, 28], [-12, 24]], a, ol),
        poly([[14, 8], [28, 28], [12, 24]], a, ol),
        poly([[-7, 22], [0, 42], [7, 22]], '#ffb703'));
      break;
    case 'dome':
      p.push(rect(-30, 6, 60, 30, '#d9d4c5', ol),
        poly([[-30, 8], [-22, -18], [0, -30], [22, -18], [30, 8]], c, ol),
        rect(-4, -38, 22, 8, a, ol), rect(-7, 16, 14, 20, '#3b2a20', ol),
        rect(-24, 14, 10, 10, GOLD, ol), rect(15, 14, 10, 10, GOLD, ol));
      break;
    case 'telescope':
      p.push(line([[-24, 34], [0, 6]], '#5a4632', 5), line([[24, 34], [0, 6]], '#5a4632', 5),
        line([[0, 34], [0, 6]], '#5a4632', 5),
        poly([[-30, 2], [18, -30], [27, -18], [-18, 14]], c, ol),
        poly([[18, -30], [30, -38], [37, -26], [27, -18]], a, ol),
        circ(0, 4, 6, GOLD, ol));
      break;
    default:
      p.push(circ(0, 0, 22, c, ol), circ(0, 0, 10, a));
  }
  if (o.pattern) {
    // A bold overlay pattern: stripes one way, dots the other, by kind.
    if (['stall', 'booth', 'house'].includes(o.kind)) {
      // Stripes on the body only, so the awning/roof stays readable.
      for (let i = -2; i <= 2; i++) p.push(line([[i * 12, 34], [i * 12, 4]], '#ffffff', 5, { alpha: 0.5 }));
    } else if (o.kind === 'tent') {
      for (let i = -2; i <= 2; i++) p.push(line([[i * 13, 28], [i * 4, -24]], '#ffffff', 4, { alpha: 0.45 }));
    } else {
      for (const [x, y] of [[-14, -12], [0, -18], [14, -10], [-10, 6], [8, 8], [0, 20]]) {
        p.push(circ(x, y, 4.5, '#ffffff', { alpha: 0.8 }));
      }
    }
  }
  return p;
}

// Move local art into a panel: flip, tilt, scale, translate, clip.
function place(prims, o, panel) {
  const cos = Math.cos(o.tilt || 0), sin = Math.sin(o.tilt || 0);
  const map = ([x, y]) => {
    const fx = x * o.flip, fy = y;
    return [
      panel.x + o.x + (fx * cos - fy * sin) * o.scale,
      panel.y + o.y + (fx * sin + fy * cos) * o.scale,
    ];
  };
  const clip = [panel.x, panel.y, panel.w, panel.h];
  return prims.map((pr) => {
    const q = { ...pr, clip };
    if (pr.t === 'poly' || pr.t === 'line') {
      q.pts = pr.pts.map(map);
      if (pr.sw) q.sw = pr.sw * o.scale;
    } else if (pr.t === 'rect') {
      const corners = [[pr.x, pr.y], [pr.x + pr.w, pr.y], [pr.x + pr.w, pr.y + pr.h], [pr.x, pr.y + pr.h]];
      q.t = 'poly'; q.pts = corners.map(map); delete q.x; delete q.y; delete q.w; delete q.h;
    } else {
      [q.x, q.y] = map([pr.x, pr.y]);
      if (pr.r) q.r = pr.r * o.scale;
      if (pr.rx) { q.rx = pr.rx * o.scale; q.ry = pr.ry * o.scale; q.rot = (o.tilt || 0) + (pr.rot || 0); }
      if (pr.sw) q.sw = pr.sw * o.scale;
    }
    return q;
  });
}

// ---- scene background (identical in both pictures) ----------------------
function background(level, panel) {
  const p = [];
  const clip = [panel.x, panel.y, panel.w, panel.h];
  const add = (pr) => p.push({ ...pr, clip });
  const hz = level.horizon;
  // Sky as a smooth three-stop vertical gradient.
  add({ t: 'gradient', x: panel.x, y: panel.y, w: panel.w, h: hz,
    stops: [[0, level.sky[0]], [0.55, level.sky[1]], [1, level.sky[2]]] });
  // Sun or moon, low and to one side.
  const night = ['camp', 'observatory', 'festival'].includes(level.id);
  const cx = night ? 492 : 408, cy = night ? 92 : 78;
  if (!night) add(circ(panel.x + cx, panel.y + cy, 44, '#ffd166', { alpha: 0.22 }));
  add(circ(panel.x + cx, panel.y + cy, 32, night ? '#f4f1de' : '#ffd166'));
  if (night) add(circ(panel.x + cx - 14, panel.y + cy - 10, 28, level.sky[0]));
  // Distant hills / rooftops silhouette.
  const hills = [[0, hz], [70, hz - 58], [150, hz - 22], [235, hz - 74], [330, hz - 30],
    [420, hz - 66], [505, hz - 26], [600, hz - 52], [600, hz]];
  add(poly(hills.map(([x, y]) => [panel.x + x, panel.y + y]), level.ground2, { alpha: 0.55 }));
  add(rect(panel.x, panel.y + hz, panel.w, panel.h - hz, level.ground));
  add(rect(panel.x, panel.y + hz, panel.w, 10, level.ground2));
  // Ground texture: waves on water, speckles on land — same in both twins.
  const hash = (i, k) => {
    const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let i = 0; i < 42; i++) {
    const x = 18 + hash(i, 1) * 550;
    const y = hz + 26 + hash(i, 2) * (panel.h - hz - 48);
    if (level.id === 'harbor') {
      add(line([[panel.x + x, panel.y + y], [panel.x + x + 22, panel.y + y]], '#bfe3ea', 3, { alpha: 0.5 }));
    } else {
      add(ell(panel.x + x, panel.y + y, 9, 3.5, level.ground2, { alpha: 0.8 }));
    }
  }
  if (level.id === 'harbor') {
    // A wooden pier along the bottom for the crates and the cat.
    add(rect(panel.x, panel.y + 508, panel.w, 72, '#6b4a2f'));
    add(rect(panel.x, panel.y + 508, panel.w, 8, '#8a6238'));
    for (let i = 0; i < 10; i++) {
      add(line([[panel.x + i * 64, panel.y + 516], [panel.x + i * 64, panel.y + 580]], '#54381f', 3));
    }
  }
  if (level.id === 'market' || level.id === 'festival') {
    // Bunting strung across the top.
    for (let s = 0; s < 2; s++) {
      const y0 = 26 + s * 44;
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const x = (i / 20) * 600;
        pts.push([panel.x + x, panel.y + y0 + Math.sin((i / 20) * Math.PI) * 26]);
      }
      add(line(pts, '#f5ead2', 2, { alpha: 0.7 }));
      for (let i = 1; i < 10; i++) {
        const x = i * 60, y = y0 + Math.sin((i / 10) * Math.PI) * 26;
        add(poly([[panel.x + x - 9, panel.y + y], [panel.x + x + 9, panel.y + y],
          [panel.x + x, panel.y + y + 20]], level.palette[i % level.palette.length]));
      }
    }
  }
  if (level.id === 'festival') {
    for (const [fx, fy, col] of [[110, 120, '#ffd166'], [300, 84, '#ef476f'], [480, 130, '#06d6a0']]) {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        add(line([[panel.x + fx + Math.cos(a) * 8, panel.y + fy + Math.sin(a) * 8],
          [panel.x + fx + Math.cos(a) * 30, panel.y + fy + Math.sin(a) * 30]], col, 3, { alpha: 0.85 }));
      }
      add(circ(panel.x + fx, panel.y + fy, 5, '#ffffff'));
    }
  }
  return p;
}

// ---- buttons ------------------------------------------------------------
export function layoutButtons(state) {
  const btns = [];
  const bottom = [
    ['hint', `Hint (H) · ${state.hintsLeft}`], ['pause', state.phase === 'paused' ? 'Resume (P)' : 'Pause (P)'],
    ['restart', 'Restart (R)'], ['sound', state.muted ? 'Sound off (M)' : 'Sound on (M)'],
    ['menu', 'Levels'],
  ];
  let x = 548;
  for (const [id, label] of bottom) {
    const w = id === 'hint' ? 132 : id === 'sound' ? 150 : 118;
    btns.push({ id, label, x, y: 742, w, h: 40 });
    x += w + 10;
  }
  if (state.phase === 'title') {
    LEVELS.forEach((lv, i) => btns.push({
      id: `level${i}`, label: `${i + 1}. ${lv.name}`, sub: `${lv.diffs} differences`,
      x: 420, y: 300 + i * 52, w: 440, h: 44,
    }));
  } else if (state.phase === 'levelclear') {
    btns.push({ id: 'next', label: state.levelIdx >= LEVELS.length - 1 ? 'See final grade' : 'Next scene →', x: 490, y: 512, w: 300, h: 52 });
  } else if (state.phase === 'victory' || state.phase === 'gameover') {
    btns.push({ id: 'again', label: 'Play again', x: 490, y: 512, w: 300, h: 52 });
  } else if (state.phase === 'paused') {
    btns.push({ id: 'pause', label: 'Resume', x: 490, y: 430, w: 300, h: 52 });
  }
  return btns;
}

function pill(p, x, y, w, label, value, fill = PANEL, valueFill = INK) {
  p.push(rect(x, y, w, 56, fill, { r: 14, stroke: EDGE, sw: 2 }));
  p.push(text(label, x + w / 2, y + 17, 13, MUTED, { align: 'center' }));
  p.push(text(value, x + w / 2, y + 42, 26, valueFill, { align: 'center' }));
}

function stars(p, cx, cy, n, r = 17) {
  for (let i = 0; i < 3; i++) {
    p.push(poly(starPts(cx + (i - 1) * (r * 2 + 8), cy, r), i < n ? GOLD : '#3a4a66',
      { stroke: OUTLINE, sw: 1.5 }));
  }
}

// ---- the whole frame -----------------------------------------------------
export function buildDrawList(state) {
  const p = [];
  const { scene } = state;
  const level = scene.level;
  const found = new Set(state.found);
  const left = scene.diffs.length - found.size;
  p.push(rect(0, 0, W, H, '#10182b'));

  // Pictures.
  PANELS.forEach((panel, side) => {
    p.push(...background(level, panel));
    const diffByObject = new Map(scene.diffs.map((d) => [d.objectId, d]));
    for (const obj of scene.objects) {
      const diff = diffByObject.get(obj.id);
      const shown = side === 0 ? originalObject(obj, diff) : twinObject(obj, diff);
      if (shown) p.push(...place(objectArt(shown), shown, panel));
    }
    p.push(rect(panel.x, panel.y, panel.w, panel.h, null, { r: 16, stroke: EDGE, sw: 3 }));
    p.push(rect(panel.x + 14, panel.y + 12, 132, 30, '#10182b', { r: 9, alpha: 0.82 }));
    p.push(text(panel.label, panel.x + 80, panel.y + 32, 16, GOLD, { align: 'center' }));
  });

  // Hint ring (both pictures), found markers, wrong mark, cursor.
  const now = state.now || 0;
  for (const panel of PANELS) {
    if (state.hintDiffId != null && now < (state.hintUntil || 0)) {
      const d = scene.diffs[state.hintDiffId];
      if (d && !found.has(d.id)) {
        const rr = d.r + 12 + Math.sin(now * 6) * 4;
        for (let i = 0; i < 12; i += 2) {
          const a0 = (i / 12) * Math.PI * 2, a1 = ((i + 1) / 12) * Math.PI * 2;
          const pts = [];
          for (let k = 0; k <= 4; k++) {
            const a = a0 + ((a1 - a0) * k) / 4;
            pts.push([panel.x + d.x + Math.cos(a) * rr, panel.y + d.y + Math.sin(a) * rr]);
          }
          p.push(line(pts, GOLD, 5));
        }
      }
    }
    for (const d of scene.diffs) {
      if (!found.has(d.id)) continue;
      const age = now - (state.foundAt?.[d.id] ?? -10);
      const pulse = age < 0.6 ? 1 + (0.6 - age) * 0.45 : 1;
      const rr = d.r * pulse;
      p.push(ring(panel.x + d.x, panel.y + d.y, rr, '#ffffff', 9, { alpha: 0.85 }));
      p.push(ring(panel.x + d.x, panel.y + d.y, rr, GREEN, 5));
      const bx = panel.x + d.x + rr * 0.72, by = panel.y + d.y - rr * 0.72;
      p.push(circ(bx, by, 13, GREEN, { stroke: '#ffffff', sw: 3 }));
      p.push(line([[bx - 6, by], [bx - 1.5, by + 5], [bx + 7, by - 5]], '#ffffff', 3.5));
    }
    if (state.wrong && now < state.wrong.until) {
      const { x, y } = state.wrong;
      const alpha = Math.max(0, (state.wrong.until - now) / 0.7);
      p.push(line([[panel.x + x - 14, panel.y + y - 14], [panel.x + x + 14, panel.y + y + 14]], RED, 6, { alpha }));
      p.push(line([[panel.x + x + 14, panel.y + y - 14], [panel.x + x - 14, panel.y + y + 14]], RED, 6, { alpha }));
    }
    if (state.cursor?.show && state.phase === 'play') {
      const { x, y } = state.cursor;
      p.push(ring(panel.x + x, panel.y + y, 17, '#ffffff', 2.5, { alpha: 0.9 }));
      p.push(line([[panel.x + x - 25, panel.y + y], [panel.x + x - 9, panel.y + y]], '#ffffff', 2.5));
      p.push(line([[panel.x + x + 9, panel.y + y], [panel.x + x + 25, panel.y + y]], '#ffffff', 2.5));
      p.push(line([[panel.x + x, panel.y + y - 25], [panel.x + x, panel.y + y - 9]], '#ffffff', 2.5));
      p.push(line([[panel.x + x, panel.y + y + 9], [panel.x + x, panel.y + y + 25]], '#ffffff', 2.5));
    }
  }

  // HUD.
  p.push(rect(0, 0, W, 96, '#0c1322'));
  p.push(text('TWIN LANTERNS', 24, 40, 34, INK));
  p.push(text(`Scene ${state.levelIdx + 1}/5 · ${level.name} — ${level.tag}`, 24, 72, 17, MUTED, { bold: false }));
  pill(p, 560, 16, 118, 'TIME', fmtTime(state.timeLeft), PANEL,
    state.timeLeft <= 20 && state.phase === 'play' ? RED : INK);
  pill(p, 688, 16, 150, 'FOUND', `${found.size} / ${scene.diffs.length}`);
  pill(p, 848, 16, 128, 'LEFT', left, '#3d2c07', GOLD);
  pill(p, 986, 16, 128, 'SCORE', state.score);
  pill(p, 1124, 16, 132, 'COMBO', state.combo > 1 ? `x${state.combo}` : '—', PANEL,
    state.combo > 1 ? GOLD : MUTED);

  // Bottom bar: message, progress, buttons, credits.
  p.push(rect(0, 692, W, 108, '#0c1322'));
  const msg = state.message || '';
  p.push(text(msg, 24, 726, msg.length > 58 ? 16 : msg.length > 46 ? 18 : 21, INK));
  LEVELS.forEach((lv, i) => {
    const cx = 34 + i * 42;
    const done = state.levelResults?.[i];
    p.push(circ(cx, 762, 15, i === state.levelIdx ? GOLD : done ? GREEN : '#26365a',
      { stroke: EDGE, sw: 2 }));
    p.push(text(i + 1, cx, 768, 16, i === state.levelIdx ? '#10182b' : INK, { align: 'center' }));
  });
  p.push(text('Click a picture · Arrows + Enter', 262, 768, 15, MUTED, { bold: false }));
  for (const b of layoutButtons(state)) {
    if (b.y < 700) continue;
    p.push(rect(b.x, b.y, b.w, b.h, '#1c2c4c', { r: 11, stroke: EDGE, sw: 2 }));
    p.push(text(b.label, b.x + b.w / 2, b.y + 26, 16, INK, { align: 'center' }));
  }
  p.push(text('Twin Lanterns — an original spot-the-difference game · Built for make.fun · Seed ' + state.seed,
    24, 794, 11, '#6d7f9c', { bold: false }));

  // Overlays keep the pictures and the LEFT counter visible around them.
  const overlay = (title, sub) => {
    p.push(rect(0, 96, W, 596, '#0a0f1e', { alpha: 0.3 }));
    p.push(rect(385, 168, 510, 428, '#14213d', { r: 22, stroke: GOLD, sw: 3 }));
    p.push(text(title, 640, 228, 40, INK, { align: 'center' }));
    if (sub) p.push(text(sub, 640, 262, 18, MUTED, { align: 'center', bold: false }));
  };
  if (state.phase === 'title') {
    overlay('Twin Lanterns', 'Two pictures, a handful of lies. Find every difference.');
    p.push(text('Pick a scene — later scenes hide subtler changes:', 640, 290, 16, MUTED, { align: 'center', bold: false }));
  } else if (state.phase === 'paused') {
    overlay('Paused', 'The lanterns wait. Press P or Resume to keep looking.');
    stars(p, 640, 350, 0);
  } else if (state.phase === 'levelclear') {
    const r = state.lastResult || {};
    overlay(`${level.name} cleared!`, `All ${scene.diffs.length} differences found`);
    stars(p, 640, 320, r.stars || 0, 24);
    const rows = [
      ['Time left', fmtTime(state.timeLeft)], ['Mistakes', state.mistakes],
      ['Hints used', r.hintsUsed ?? 0], ['Best combo', `x${state.bestCombo || 1}`],
      ['Scene score', `+${r.gained ?? 0}`], ['Total score', state.score],
    ];
    rows.forEach(([k, v], i) => {
      const y = 372 + i * 24;
      p.push(text(k, 500, y, 17, MUTED, { bold: false }));
      p.push(text(v, 780, y, 17, INK, { align: 'right' }));
    });
  } else if (state.phase === 'victory') {
    overlay('Festival complete!', 'Every scene solved — sharp eyes.');
    p.push(text(state.grade || 'A', 640, 368, 92, GOLD, { align: 'center' }));
    p.push(text(`Final score ${state.score} · Best combo x${state.bestCombo || 1}`, 640, 408, 20, INK, { align: 'center' }));
    LEVELS.forEach((lv, i) => {
      const y = 442 + i * 0; // single row of scene stars below
      void y;
      const cx = 470 + i * 86;
      p.push(text(lv.name.split(' ')[0], cx, 448, 13, MUTED, { align: 'center', bold: false }));
      stars(p, cx, 474, state.levelResults?.[i]?.stars || 0, 10);
    });
  } else if (state.phase === 'gameover') {
    overlay('Time up', `${level.name}: ${found.size} of ${scene.diffs.length} found, ${left} still hiding.`);
    p.push(text('Wrong clicks cost 5 seconds. A hint costs 100 points', 640, 340, 17, MUTED, { align: 'center', bold: false }));
    p.push(text('but never time — spend one before the clock runs dry.', 640, 366, 17, MUTED, { align: 'center', bold: false }));
    stars(p, 640, 430, 0, 20);
  }
  // Overlay buttons on top.
  for (const b of layoutButtons(state)) {
    if (b.y >= 700) continue;
    const primary = ['next', 'again'].includes(b.id) || b.id === `level${state.levelIdx}`;
    p.push(rect(b.x, b.y, b.w, b.h, primary ? '#8a5a07' : '#1c2c4c',
      { r: 12, stroke: primary ? GOLD : EDGE, sw: 2 }));
    if (b.sub) {
      p.push(text(b.label, b.x + 22, b.y + 29, 19, INK));
      p.push(text(b.sub, b.x + b.w - 22, b.y + 29, 15, GOLD, { align: 'right' }));
    } else {
      p.push(text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 7, 20, INK, { align: 'center' }));
    }
  }
  return p;
}
