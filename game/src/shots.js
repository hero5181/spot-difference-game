// Deterministic staged states for screenshots (?shot=cover|play|hint|end).
// Every shot shows the brief's essentials: the two pictures side by side,
// markers on differences already found, several still unfound, and the
// LEFT counter in the HUD.

import { generateLevel } from './scenes.js';

export function freshState(levelIdx, seed) {
  const scene = generateLevel(levelIdx, seed);
  return {
    phase: 'play', levelIdx, seed, scene,
    found: [], foundAt: {}, mistakes: 0, hintsLeft: 3, hintsUsed: 0,
    score: 0, combo: 0, bestCombo: 0,
    timeLeft: scene.level.time, elapsed: 0, now: 0,
    message: `Find ${scene.diffs.length} differences in ${scene.level.name}.`,
    hintDiffId: null, hintUntil: 0, wrong: null,
    cursor: { x: 300, y: 290, show: false },
    muted: false, levelResults: [], lastResult: null, grade: null,
    scoreAtLevelStart: 0,
  };
}

function stage(levelIdx, seed, foundCount, patch) {
  const s = freshState(levelIdx, seed);
  s.now = 40;
  s.found = s.scene.diffs.slice(0, foundCount).map((d) => d.id);
  s.foundAt = Object.fromEntries(s.found.map((id) => [id, 30]));
  Object.assign(s, patch);
  return s;
}

export function stagedState(name, seed = 7) {
  switch (name) {
    case 'cover': // Festival mid-hunt behind the title card.
      return stage(4, seed, 4, {
        phase: 'title', score: 2850, combo: 4, bestCombo: 6,
        timeLeft: 132, hintsLeft: 2, hintsUsed: 1, mistakes: 1,
        message: 'Four found in the festival — six still hiding.',
        levelResults: [{ stars: 3 }, { stars: 3 }, { stars: 2 }, { stars: 2 }],
      });
    case 'play': // Harbor, first scene, two found.
      return stage(0, seed, 2, {
        score: 450, combo: 2, bestCombo: 2, timeLeft: 108,
        message: 'Two circled already — three still hiding in the harbor.',
        cursor: { x: 330, y: 385, show: true },
      });
    case 'hint': // Observatory with the hint ring lit.
      return (() => {
        const s = stage(3, seed, 3, {
          score: 1740, combo: 3, bestCombo: 5, timeLeft: 96,
          hintsLeft: 2, hintsUsed: 1, mistakes: 2,
          message: 'Hint lit: something near the ring is not what it seems.',
        });
        const target = s.scene.diffs.find((d) => !s.found.includes(d.id));
        s.hintDiffId = target.id;
        s.hintUntil = s.now + 3;
        return s;
      })();
    case 'end': // Festival finale: seven found, three still hiding, clock low.
      return stage(4, seed, 7, {
        score: 4120, combo: 5, bestCombo: 8, timeLeft: 47,
        hintsLeft: 1, hintsUsed: 2, mistakes: 1,
        message: 'Three left in the festival — the clock is loud now.',
        levelResults: [{ stars: 3 }, { stars: 3 }, { stars: 2 }, { stars: 3 }],
      });
    default:
      return null;
  }
}
