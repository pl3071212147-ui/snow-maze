// Maze generation and solving: a perfect maze carved by depth-first search,
// then a few extra walls knocked down so there are loops and shortcuts.

export const DIRECTIONS = {
  up: { dx: 0, dy: -1, wall: 0, opposite: 2 },
  right: { dx: 1, dy: 0, wall: 1, opposite: 3 },
  down: { dx: 0, dy: 1, wall: 2, opposite: 0 },
  left: { dx: -1, dy: 0, wall: 3, opposite: 1 },
};
const DIR_LIST = Object.values(DIRECTIONS);

export function generateMaze(cols, rows, rng) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    cells.push([]);
    for (let x = 0; x < cols; x++) cells[y].push({ x, y, walls: [1, 1, 1, 1], visited: false });
  }
  const stack = [cells[0][0]];
  cells[0][0].visited = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const options = DIR_LIST.filter((d) => {
      const nx = cur.x + d.dx, ny = cur.y + d.dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !cells[ny][nx].visited;
    });
    if (!options.length) { stack.pop(); continue; }
    const d = options[Math.floor(rng() * options.length)];
    const nxt = cells[cur.y + d.dy][cur.x + d.dx];
    cur.walls[d.wall] = 0;
    nxt.walls[d.opposite] = 0;
    nxt.visited = true;
    stack.push(nxt);
  }
  // Knock a few extra walls for loops: a wrong turn can still recover.
  for (let i = 0; i < (cols * rows) / 14; i++) {
    const x = 1 + Math.floor(rng() * (cols - 2));
    const y = 1 + Math.floor(rng() * (rows - 2));
    const d = DIR_LIST[Math.floor(rng() * 4)];
    const nx = x + d.dx, ny = y + d.dy;
    if (nx > 0 && ny > 0 && nx < cols && ny < rows) {
      cells[y][x].walls[d.wall] = 0;
      cells[ny][nx].walls[d.opposite] = 0;
    }
  }
  return cells;
}

export function scatterFlakes(cols, rows, count, rng) {
  const flakes = new Set();
  while (flakes.size < count) {
    const x = Math.floor(rng() * cols);
    const y = Math.floor(rng() * rows);
    if ((x || y) && !(x === cols - 1 && y === rows - 1)) flakes.add(x + ',' + y);
  }
  return flakes;
}

// Shortest path from (sx, sy) to (tx, ty) as a list of direction names.
// Used by the screenshot shots to walk the snowman part-way through a maze.
export function solvePath(cells, sx, sy, tx, ty) {
  const rows = cells.length, cols = cells[0].length;
  const prev = new Map([[sx + ',' + sy, null]]);
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.shift();
    if (x === tx && y === ty) break;
    for (const [name, d] of Object.entries(DIRECTIONS)) {
      if (cells[y][x].walls[d.wall]) continue;
      const nx = x + d.dx, ny = y + d.dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const key = nx + ',' + ny;
      if (!prev.has(key)) { prev.set(key, { from: x + ',' + y, name }); queue.push([nx, ny]); }
    }
  }
  const path = [];
  let key = tx + ',' + ty;
  while (prev.get(key)) { path.unshift(prev.get(key).name); key = prev.get(key).from; }
  return path;
}
