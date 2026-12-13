// Snow Maze game state and input: keyboard (arrows / WASD), mouse (click the
// cell beside the snowman), and on-screen buttons. A run is timed and counted
// (steps and snowflakes); each level is a bigger maze with more snowflakes.
// Screenshot shots: ?shot=start|play|end|level3&seed=N walks a seeded maze
// to a fixed moment so screenshots are real renders of this same code.

import { makeRng, seedFromQuery } from './random.js';
import { DIRECTIONS, generateMaze, scatterFlakes, solvePath } from './maze.js';
import { drawGame, drawMinimap } from './render.js';
import { beep, isSoundOn, setSoundOn } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const miniCtx = document.getElementById('mini').getContext('2d');
const el = (id) => document.getElementById(id);

const state = {
  level: 1, cols: 0, rows: 0, cells: [], px: 0, py: 0,
  exitX: 0, exitY: 0, flakes: new Set(), got: 0, steps: 0,
  seen: [], finished: false,
};
let startT = 0;
let timerOn = false;
let frozenTime = null; // screenshot shots pin the clock to a believable run time

function markSeen() {
  for (let y = Math.max(0, state.py - 1); y <= Math.min(state.rows - 1, state.py + 1); y++) {
    for (let x = Math.max(0, state.px - 1); x <= Math.min(state.cols - 1, state.px + 1); x++) {
      state.seen[y][x] = true;
    }
  }
}

function syncHud() {
  el('lv').textContent = state.level;
  el('st').textContent = state.steps;
  el('fl').textContent = state.got + '/' + (state.got + state.flakes.size);
}

function draw() {
  drawGame(ctx, state);
  drawMinimap(miniCtx, state);
}

function setupLevel(level, seed) {
  state.level = level;
  state.cols = 13 + level * 2;
  state.rows = 13 + level * 2;
  const rng = makeRng(seed ?? (Date.now() % 2147483647));
  state.cells = generateMaze(state.cols, state.rows, rng);
  state.px = 0; state.py = 0;
  state.exitX = state.cols - 1; state.exitY = state.rows - 1;
  state.steps = 0; state.got = 0; state.finished = false;
  state.seen = Array.from({ length: state.rows }, () => Array(state.cols).fill(false));
  markSeen();
  state.flakes = scatterFlakes(state.cols, state.rows, 4 + level, rng);
  el('msg').textContent = '';
  frozenTime = null;
  startT = performance.now();
  timerOn = true;
  syncHud();
  draw();
}

function finishRun() {
  state.finished = true;
  timerOn = false;
  const t = frozenTime ?? ((performance.now() - startT) / 1000).toFixed(1);
  el('tm').textContent = t;
  el('msg').textContent =
    '🎉 过关！用时 ' + t + ' 秒 · ' + state.steps + ' 步 · 雪花 ' + state.got + ' 朵 — 3 秒后下一关';
  beep(660, 0.2);
  setTimeout(() => beep(990, 0.3), 180);
  if (!frozenTime) setTimeout(() => setupLevel(state.level + 1), 3000);
}

function move(dir) {
  if (state.finished) return;
  const d = DIRECTIONS[dir];
  if (state.cells[state.py][state.px].walls[d.wall]) { beep(140, 0.08); return; }
  state.px += d.dx; state.py += d.dy; state.steps++;
  markSeen();
  beep(520, 0.05);
  const key = state.px + ',' + state.py;
  if (state.flakes.has(key)) { state.flakes.delete(key); state.got++; beep(880, 0.15); }
  syncHud();
  draw();
  if (state.px === state.exitX && state.py === state.exitY) finishRun();
}

// Walk the shortest path for a screenshot shot, collecting flakes on the way.
function walkShot(fraction, pinTime) {
  const path = solvePath(state.cells, 0, 0, state.exitX, state.exitY);
  const take = Math.max(1, Math.floor(path.length * fraction));
  setSoundOn(false);
  frozenTime = pinTime;
  for (const dir of path.slice(0, take)) move(dir);
  el('tm').textContent = pinTime;
  timerOn = false;
  draw();
}

function start() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const seed = seedFromQuery(location.search) ?? 20261213;
  if (shot === 'start') { setupLevel(1, seed); frozenTime = '0.0'; el('tm').textContent = '0.0'; timerOn = false; }
  else if (shot === 'play') { setupLevel(1, seed); walkShot(0.55, '18.6'); }
  else if (shot === 'level3') { setupLevel(3, seed); walkShot(0.4, '31.2'); }
  else if (shot === 'end') { setupLevel(1, seed); walkShot(1, '42.8'); }
  else setupLevel(1, seedFromQuery(location.search));
}

setInterval(() => {
  if (timerOn) el('tm').textContent = ((performance.now() - startT) / 1000).toFixed(1);
}, 100);

document.addEventListener('keydown', (e) => {
  const dir = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', s: 'down', a: 'left', d: 'right',
    W: 'up', S: 'down', A: 'left', D: 'right',
  }[e.key];
  if (dir) { e.preventDefault(); move(dir); }
});

// Mouse: click a neighbouring cell to step into it.
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const cellX = Math.floor(((e.clientX - rect.left) / rect.width) * state.cols);
  const cellY = Math.floor(((e.clientY - rect.top) / rect.height) * state.rows);
  const dx = cellX - state.px, dy = cellY - state.py;
  if (Math.abs(dx) + Math.abs(dy) !== 1) return;
  move(dx === 1 ? 'right' : dx === -1 ? 'left' : dy === 1 ? 'down' : 'up');
});

document.querySelectorAll('.pad button[data-d]').forEach((b) => {
  b.addEventListener('click', () => move(b.dataset.d));
});
el('restart').addEventListener('click', () => setupLevel(state.level));
el('sound').addEventListener('click', (e) => {
  setSoundOn(!isSoundOn());
  e.target.textContent = isSoundOn() ? '🔊 音效开' : '🔇 音效关';
});

start();
