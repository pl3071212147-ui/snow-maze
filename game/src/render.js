// Drawing the maze, the snowman, the Christmas-tree exit, snowflakes,
// the explored tint, and the minimap that fills in as you walk.

export function drawGame(ctx, state) {
  const { cols, rows, cells, px, py, exitX, exitY, flakes, seen } = state;
  const W = ctx.canvas.width, s = W / cols;
  ctx.fillStyle = '#eaf4ff';
  ctx.fillRect(0, 0, W, ctx.canvas.height);
  // Explored tint: where the snowman has been.
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (seen[y][x]) { ctx.fillStyle = 'rgba(120,180,255,.18)'; ctx.fillRect(x * s, y * s, s, s); }
  }
  // The way out: a Christmas tree in the far corner, drawn (not an emoji)
  // so it stays bold and findable at screenshot size.
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  drawExitTree(ctx, (exitX + 0.5) * s, (exitY + 0.5) * s, s);
  // Snowflakes worth collecting on the way.
  ctx.fillStyle = '#7ec8ff';
  ctx.font = (s * 0.55) + 'px serif';
  flakes.forEach((key) => {
    const [a, b] = key.split(',').map(Number);
    ctx.fillText('❄', (a + 0.5) * s, (b + 0.55) * s);
  });
  drawWalls(ctx, cells, cols, rows, s);
  drawSnowman(ctx, (px + 0.5) * s, (py + 0.5) * s, s * 0.30);
}

function drawExitTree(ctx, cx, cy, s) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(cx - s * 0.06, cy + s * 0.28, s * 0.12, s * 0.16);
  ctx.fillStyle = '#1e9e57';
  for (let i = 0; i < 3; i++) {
    const w = s * (0.42 - i * 0.1), top = cy - s * 0.42 + i * s * 0.24;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx - w, top + s * 0.34);
    ctx.lineTo(cx + w, top + s * 0.34);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffd23f';
  ctx.font = (s * 0.34) + 'px serif';
  ctx.fillText('★', cx, cy - s * 0.44);
  ctx.fillStyle = '#e63946';
  for (const [dx, dy] of [[-0.18, 0.05], [0.16, 0.18], [0, -0.12]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, cy + dy * s, s * 0.055, 0, 7);
    ctx.fill();
  }
}

function drawWalls(ctx, cells, cols, rows, s) {
  ctx.strokeStyle = '#1d4e89';
  ctx.lineWidth = Math.max(3, s / 7);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const w = cells[y][x].walls, X = x * s, Y = y * s;
    if (w[0]) { ctx.moveTo(X, Y); ctx.lineTo(X + s, Y); }
    if (w[3]) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + s); }
    if (y === rows - 1 && w[2]) { ctx.moveTo(X, Y + s); ctx.lineTo(X + s, Y + s); }
    if (x === cols - 1 && w[1]) { ctx.moveTo(X + s, Y); ctx.lineTo(X + s, Y + s); }
  }
  ctx.stroke();
}

function drawSnowman(ctx, cx, cy, r) {
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#9db8d2';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx, cy + r * 0.45, r * 0.95, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.55, r * 0.68, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(cx - r * 0.25, cy - r * 0.65, r * 0.09, 0, 7);
  ctx.arc(cx + r * 0.25, cy - r * 0.65, r * 0.09, 0, 7);
  ctx.fill();
  ctx.fillStyle = '#f5821f'; // carrot nose
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.5);
  ctx.lineTo(cx + r * 0.55, cy - r * 0.38);
  ctx.lineTo(cx, cy - r * 0.32);
  ctx.fill();
  ctx.fillStyle = '#e63946'; // red scarf
  ctx.fillRect(cx - r * 0.7, cy - r * 0.18, r * 1.4, r * 0.28);
}

// The map that fills as you go: explored cells light up, exit green, you red.
export function drawMinimap(ctx, state) {
  const { cols, rows, px, py, exitX, exitY, seen } = state;
  const ms = ctx.canvas.width / cols;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (seen[y][x]) { ctx.fillStyle = 'rgba(160,210,255,.75)'; ctx.fillRect(x * ms, y * ms, ms - 1, ms - 1); }
  }
  ctx.fillStyle = '#2ecc71';
  ctx.fillRect(exitX * ms, exitY * ms, ms, ms);
  ctx.fillStyle = '#e63946';
  ctx.beginPath();
  ctx.arc((px + 0.5) * ms, (py + 0.5) * ms, Math.max(3, ms * 0.45), 0, 7);
  ctx.fill();
}
