# 雪人迷宫 Snow Maze

A complete, original maze game that plays offline in a desktop browser from its
own static files. Guide the little snowman through the maze to the Christmas
tree exit, collect snowflakes on the way, and beat the clock. The minimap
fills in as you explore; every level is a bigger maze with more snowflakes.

Entry for the make.fun bounty "Make the best maze game"
(`best-maze-game-20261212-1200`).

## Play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
HTTP server). No network request, no build step, no dependencies.

- Move: arrow keys / WASD, mouse click on a neighbouring cell, or the
  on-screen buttons.
- The run is timed and counted: seconds, steps, and snowflakes in the HUD.
- Sound is tiny WebAudio beeps (step, wall bump, pickup, finish), toggleable.
- `?seed=N` reproduces a maze; `?shot=start|play|level3|end&seed=N` renders
  the fixed moments used for `screenshots/` (see `shots.json`).

## Layout

- `main.ts` — Node 22 entry program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` via `buildDossier`.
  Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- `vendor/makefun-game.ts` — copied from the make.fun kit unchanged.
- `game/` — the playable game: `index.html`, `style.css`, and ES modules in
  `game/src/` (`random.js` seeded RNG, `maze.js` generation/solving,
  `render.js` drawing, `sound.js` beeps, `main.js` state and input).
- `screenshots/` — 4 real renders of the game in Chrome (first is the cover).
- `LICENSE` — MIT.
- `transcripts/` — see its README: the transcript bundle is uploaded with the
  submission, made by the kit CLI, not committed here.

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/pl3071212147-ui/snow-maze/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/pl3071212147-ui/snow-maze/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
