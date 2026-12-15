# Twin Lanterns 🏮

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hero5181/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/hero5181/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An original spot-the-difference game for the desktop browser, entered in
make.fun's [best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
bounty. **Two pictures, a handful of lies.** Five hand-composed illustrated
scenes — a harbor at dawn, a noon market, a pine camp at dusk, an observatory
at night and a lantern festival — each shown twice, with a few quiet changes
hiding in the twin.

## How it plays

- **Five scenes, rising subtlety** — 5 differences in Harbor Dawn up to 10 in
  the Lantern Festival. Early changes are loud (a boat recoloured, a house
  vanished); later ones whisper (a shade apart, shifted a few pixels, one
  mushroom fewer, a lantern tilted).
- **Click either picture** where the twins differ. Found differences are
  circled in green on both pictures, with a live **LEFT** counter so you
  always know how many are still hiding.
- **Clock and combo** — each scene is timed. A find scores 200 plus a combo
  bonus that grows with every consecutive hit; a wrong click costs 5 seconds
  and 50 points and breaks the combo.
- **Hints that cost points, never time** — three per scene; a hint rings one
  hiding difference in gold for 100 points.
- **Settlement and grades** — every scene ends with a star rating (flawless
  runs earn a bonus), and clearing all five earns a final S/A/B/C grade.
- **Seeded and verifiable** — scenes are generated from a seed (`?seed=42`),
  so colours and differences are reproducible, spaced apart so markers
  stay readable, and checked by tests. Screenshot scenes are built in:
  `?shot=cover|play|hint|end&seed=7`.
- **Keyboard friendly** — arrows/WASD move a crosshair shown on both
  pictures, Enter guesses, H hints, P pauses, R restarts, M mutes, 1–5 pick
  a scene. Sound is synthesized WebAudio; there are no asset files at all —
  every scene is drawn procedurally on canvas.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

or serve `game/` with any static HTTP server and open `index.html`.

## Layout

- `game/index.html`, `game/style.css` — page frame
- `game/src/scenes.js` — the five scenes, seeded difference generation, mutations
- `game/src/draw.js` — the whole frame as a draw list (pictures, HUD, overlays)
- `game/src/main.js` — state, timer, scoring, input, canvas painting
- `game/src/shots.js` — deterministic staged states for screenshots
- `game/src/audio.js` — synthesized sound effects
- `game/src/rng.js` — seeded RNG
- `main.ts` — copies `game/` + `screenshots/` to the output and writes the dossier
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged

MIT licensed. Built for [make.fun](https://make.fun).
