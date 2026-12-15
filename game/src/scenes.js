// Scene definitions and seeded difference generation for Twin Lanterns.
//
// Each level is a hand-composed illustrated scene: a list of object slots
// (kind, x, y, scale) inside a 600x580 picture. A seed then deals each
// object its colours, pattern and facing, and chooses which objects carry
// a difference in the twin picture. Differences are data, not pixels:
// every one records its centre, radius and mutation kind, so the game can
// verify a click exactly and tests can prove the count and spacing.

import { makeRng, levelSeed } from './rng.js';

export const PICTURE_W = 600;
export const PICTURE_H = 580;

// Kinds that read clearly when mirrored, patterned, or counted.
const FLIPPABLE = new Set(['boat', 'gull', 'flag', 'telescope', 'sign', 'cat']);
const ROTATABLE = new Set([...FLIPPABLE, 'lantern', 'sign', 'owl', 'rocket']);
const PATTERNABLE = new Set(['boat', 'house', 'stall', 'tent', 'balloon', 'crate', 'booth', 'dome', 'lantern']);
const COUNTABLE = new Set(['fruit', 'flowers', 'stars', 'mushrooms']);

// slot: [kind, x, y, scale]
export const LEVELS = [
  {
    id: 'harbor', name: 'Harbor Dawn', tag: 'Fishing boats and first light',
    diffs: 5, time: 150,
    sky: ['#2e4a7a', '#7fb2d9', '#f7c873'], horizon: 330,
    ground: '#1d5f73', ground2: '#174c5e', accent: '#ffb454',
    mutations: ['color', 'missing', 'extra', 'scale', 'color'],
    palette: ['#e4572e', '#f2a541', '#2a9d8f', '#e9c46a', '#bc4749', '#457b9d'],
    slots: [
      ['cloud', 90, 70, 1.0], ['cloud', 300, 52, 0.8], ['cloud', 500, 88, 1.1],
      ['gull', 170, 120, 0.8], ['gull', 420, 140, 0.7], ['gull', 255, 165, 0.6],
      ['lighthouse', 528, 250, 1.15], ['house', 80, 285, 0.95], ['house', 185, 300, 0.8],
      ['flag', 300, 255, 0.9], ['lantern', 385, 285, 0.8],
      ['boat', 120, 405, 1.15], ['boat', 330, 385, 0.95], ['boat', 490, 430, 1.05],
      ['buoy', 225, 465, 0.85], ['buoy', 420, 505, 0.75],
      ['crate', 70, 520, 0.95], ['crate', 165, 540, 0.8], ['barrel', 265, 525, 0.9],
      ['cat', 360, 540, 0.85], ['fruit', 465, 545, 0.9], ['lantern', 545, 530, 0.85],
      ['flowers', 35, 355, 0.7], ['gull', 140, 200, 0.55],
    ],
  },
  {
    id: 'market', name: 'Market Noon', tag: 'Stalls, fruit and paper lanterns',
    diffs: 6, time: 160,
    sky: ['#3a86c8', '#8ecae6', '#fef3c7'], horizon: 300,
    ground: '#c98f4e', ground2: '#b57a3c', accent: '#e4572e',
    mutations: ['color', 'pattern', 'missing', 'flip', 'extra', 'scale'],
    palette: ['#d62828', '#f77f00', '#fcbf49', '#2a9d8f', '#6a4c93', '#ef476f'],
    slots: [
      ['cloud', 110, 65, 0.9], ['cloud', 470, 58, 1.0],
      ['lantern', 70, 140, 0.85], ['lantern', 200, 118, 0.75], ['lantern', 335, 142, 0.85],
      ['lantern', 465, 118, 0.75], ['lantern', 555, 150, 0.8],
      ['stall', 105, 285, 1.15], ['stall', 305, 275, 1.2], ['stall', 500, 290, 1.1],
      ['sign', 205, 205, 0.85], ['flag', 405, 200, 0.9],
      ['fruit', 80, 420, 1.0], ['fruit', 215, 445, 0.9], ['fruit', 360, 420, 1.0], ['fruit', 500, 450, 0.9],
      ['crate', 145, 530, 0.95], ['barrel', 275, 535, 0.9], ['crate', 410, 530, 0.9],
      ['cat', 60, 540, 0.85], ['flowers', 545, 535, 0.85], ['balloon', 300, 360, 0.8],
      ['gull', 150, 180, 0.6], ['house', 555, 360, 0.65],
    ],
  },
  {
    id: 'camp', name: 'Pine Camp Dusk', tag: 'Tents under the first stars',
    diffs: 7, time: 175,
    sky: ['#232946', '#5b5f97', '#e8a87c'], horizon: 320,
    ground: '#2d4a32', ground2: '#223a27', accent: '#ffd166',
    mutations: ['color', 'move', 'count', 'pattern', 'missing', 'flip', 'scale'],
    palette: ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#bc6c25', '#9d4edd'],
    slots: [
      ['stars', 90, 70, 0.9], ['stars', 300, 55, 1.0], ['stars', 500, 80, 0.85],
      ['owl', 150, 170, 0.85], ['cloud', 400, 130, 0.8],
      ['pine', 60, 285, 1.25], ['pine', 170, 265, 1.05], ['pine', 470, 270, 1.15], ['pine', 555, 300, 1.3],
      ['tent', 130, 415, 1.15], ['tent', 460, 420, 1.1],
      ['fire', 300, 450, 1.1], ['log', 205, 500, 0.95], ['log', 395, 505, 0.9],
      ['mushrooms', 70, 520, 0.95], ['mushrooms', 530, 530, 0.9], ['flowers', 250, 545, 0.85],
      ['lantern', 300, 330, 0.85], ['cat', 360, 545, 0.85], ['crate', 160, 545, 0.8],
      ['gull', 255, 150, 0.6], ['flag', 350, 250, 0.8], ['fruit', 455, 545, 0.8],
      ['pine', 300, 275, 0.85],
    ],
  },
  {
    id: 'observatory', name: 'Observatory Night', tag: 'Domes and slow planets',
    diffs: 8, time: 190,
    sky: ['#0b1026', '#1d2a52', '#3d348b'], horizon: 360,
    ground: '#232946', ground2: '#191e36', accent: '#8ecae6',
    mutations: ['shade', 'move', 'count', 'pattern', 'flip', 'missing', 'color', 'rotate'],
    palette: ['#8ecae6', '#ffb703', '#ef476f', '#06d6a0', '#c77dff', '#f4f1de'],
    slots: [
      ['stars', 80, 65, 1.0], ['stars', 260, 50, 0.9], ['stars', 450, 75, 1.0], ['stars', 555, 160, 0.8],
      ['planet', 130, 165, 1.0], ['planet', 475, 185, 0.8], ['rocket', 330, 140, 0.95],
      ['cloud', 225, 225, 0.75], ['gull', 520, 260, 0.6],
      ['dome', 125, 380, 1.2], ['dome', 465, 390, 1.1],
      ['telescope', 295, 400, 1.05], ['house', 385, 455, 0.75],
      ['lantern', 60, 500, 0.85], ['lantern', 545, 505, 0.85],
      ['crate', 170, 530, 0.9], ['barrel', 255, 540, 0.85], ['cat', 345, 540, 0.85],
      ['flowers', 440, 545, 0.8], ['sign', 70, 320, 0.75], ['flag', 300, 300, 0.8],
      ['mushrooms', 520, 545, 0.75], ['fruit', 130, 545, 0.7],
      ['planet', 95, 268, 0.55], ['owl', 435, 298, 0.7], ['stars', 195, 305, 0.65],
    ],
  },
  {
    id: 'festival', name: 'Lantern Festival', tag: 'The whole town lit at once',
    diffs: 10, time: 210,
    sky: ['#1b1035', '#4a2a6b', '#b84a6b'], horizon: 330,
    ground: '#3b2a4a', ground2: '#2e213c', accent: '#ffd166',
    mutations: ['shade', 'move', 'pattern', 'count', 'flip', 'missing', 'extra', 'rotate', 'color', 'scale'],
    palette: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f77f00', '#c77dff'],
    slots: [
      ['stars', 90, 60, 0.85], ['stars', 500, 55, 0.9],
      ['lantern', 60, 135, 0.9], ['lantern', 165, 112, 0.8], ['lantern', 275, 140, 0.9],
      ['lantern', 385, 112, 0.8], ['lantern', 490, 140, 0.9], ['lantern', 560, 110, 0.75],
      ['balloon', 110, 245, 0.95], ['balloon', 495, 250, 0.9], ['flag', 300, 225, 0.95],
      ['booth', 105, 395, 1.15], ['booth', 300, 385, 1.2], ['booth', 495, 400, 1.1],
      ['fruit', 70, 520, 0.9], ['flowers', 185, 535, 0.9], ['cat', 295, 540, 0.9],
      ['crate', 400, 530, 0.9], ['mushrooms', 510, 540, 0.85],
      ['gull', 200, 300, 0.6], ['sign', 405, 300, 0.8], ['barrel', 545, 520, 0.8],
      ['cloud', 300, 70, 0.7], ['owl', 40, 320, 0.7],
    ],
  },
];

const SHADE_PAIRS = {
  '#e4572e': '#c94f30', '#f2a541': '#d98e35', '#2a9d8f': '#238276',
  '#e9c46a': '#d4ae55', '#bc4749': '#a33d3f', '#457b9d': '#3a6a86',
  '#d62828': '#b81f1f', '#f77f00': '#d96c00', '#fcbf49': '#e0a93a',
  '#6a4c93': '#5a3f7d', '#ef476f': '#d93a5f', '#e76f51': '#cf5f43',
  '#f4a261': '#dd8a4d', '#bc6c25': '#a35d1f', '#9d4edd': '#873fc2',
  '#8ecae6': '#74b4d4', '#ffb703': '#e0a100', '#06d6a0': '#05b388',
  '#c77dff': '#b166e8', '#f4f1de': '#ddd8c2', '#ffd166': '#e8b84b',
  '#118ab2': '#0e7496',
};

function compatible(kind, mutation) {
  if (mutation === 'flip') return FLIPPABLE.has(kind);
  if (mutation === 'pattern') return PATTERNABLE.has(kind);
  if (mutation === 'count') return COUNTABLE.has(kind);
  if (mutation === 'rotate') return ROTATABLE.has(kind);
  return true;
}

// Deal one level: objects with seeded colours, plus the difference list.
// The twin picture is derived from these objects by applyMutation().
export function generateLevel(levelIdx, seed) {
  const level = LEVELS[levelIdx];
  const rng = makeRng(levelSeed(seed, levelIdx));
  const objects = level.slots.map(([kind, x, y, scale], i) => ({
    id: i, kind,
    x: x + rng.range(-5, 5), y: y + rng.range(-4, 4), scale,
    color: rng.pick(level.palette),
    accent: rng.pick(level.palette),
    flip: rng.next() < 0.5 ? 1 : -1,
    pattern: PATTERNABLE.has(kind) && rng.next() < 0.35,
    count: rng.int(3, 6),
    tilt: 0,
  }));
  for (const o of objects) if (o.accent === o.color) o.accent = level.accent;

  // Choose difference carriers: shuffled, spaced apart so markers and
  // click targets never overlap, and matched to a mutation they can show.
  const wanted = rng.shuffle(level.mutations.slice());
  const candidates = rng.shuffle(objects.slice());
  const diffs = [];
  for (const mutation of wanted) {
    const carrier = candidates.find((o) =>
      compatible(o.kind, mutation) &&
      !diffs.some((d) => d.objectId === o.id) &&
      diffs.every((d) => Math.hypot(d.x - o.x, d.y - o.y) > 92));
    if (!carrier) continue;
    const alt = rng.pick(level.palette.filter((c) => c !== carrier.color));
    diffs.push({
      id: diffs.length, objectId: carrier.id, kind: carrier.kind, mutation,
      x: carrier.x, y: carrier.y, r: Math.max(30, 38 * carrier.scale),
      altColor: mutation === 'shade' ? (SHADE_PAIRS[carrier.color] || alt) : alt,
      dx: rng.pick([-1, 1]) * rng.range(16, 28), dy: rng.range(-8, 8),
      label: describe(carrier.kind, mutation),
    });
  }
  // Top up with plain colour changes if spacing starved a mutation.
  let guard = 0;
  while (diffs.length < level.diffs && guard++ < 200) {
    const carrier = candidates.find((o) =>
      !diffs.some((d) => d.objectId === o.id) &&
      diffs.every((d) => Math.hypot(d.x - o.x, d.y - o.y) > 80));
    if (!carrier) break;
    diffs.push({
      id: diffs.length, objectId: carrier.id, kind: carrier.kind, mutation: 'color',
      x: carrier.x, y: carrier.y, r: Math.max(30, 38 * carrier.scale),
      altColor: rng.pick(level.palette.filter((c) => c !== carrier.color)),
      dx: 20, dy: 0, label: describe(carrier.kind, 'color'),
    });
  }
  return { level, levelIdx, seed, objects, diffs };
}

function describe(kind, mutation) {
  const names = {
    color: 'changed colour', shade: 'a shade apart', missing: 'vanished',
    extra: 'appeared', flip: 'turned around', scale: 'grew or shrank',
    pattern: 'pattern swapped', move: 'shifted place', count: 'one more or fewer',
    rotate: 'tilted',
  };
  return `The ${kind} ${names[mutation] || 'changed'}`;
}

// The twin picture's version of an object: null when it should not draw.
export function twinObject(obj, diff) {
  if (!diff) return obj;
  const o = { ...obj };
  switch (diff.mutation) {
    case 'missing': return null;
    case 'color': case 'shade': o.color = diff.altColor; break;
    case 'flip': o.flip = -obj.flip; break;
    case 'scale': o.scale = obj.scale * 0.66; break;
    case 'pattern': o.pattern = !obj.pattern; break;
    case 'move': o.x = obj.x + diff.dx; o.y = obj.y + diff.dy; break;
    case 'count': o.count = Math.max(1, obj.count + (obj.count >= 5 ? -2 : 2)); break;
    case 'rotate': o.tilt = 0.38; break;
    default: break;
  }
  return o;
}

// The original picture hides 'extra' carriers; the twin shows them.
export function originalObject(obj, diff) {
  if (diff && diff.mutation === 'extra') return null;
  return obj;
}
