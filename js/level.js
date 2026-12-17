// Level zonasi: toshlarni raund raqamiga qarab joylashtiradi.
import { COLS, ROWS, DIFFICULTY, MAX_STONE_RATIO } from './config.js';

export const idx = (c, r) => r * COLS + c;
export const inBounds = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS;

const rnd = (n) => Math.floor(Math.random() * n);

// Raund va darajaga ko'ra toshlar soni:
//   boshlang'ich + qadam * (raund - 1), maydonning MAX_STONE_RATIO idan oshmaydi
export function stoneTarget(diffKey, round) {
  const d = DIFFICULTY[diffKey];
  const cap = Math.floor(COLS * ROWS * MAX_STONE_RATIO);
  return Math.min(cap, d.stonesStart + d.stonesStep * (round - 1));
}

function cluster(c, r, size) {
  const cells = [[c, r]];
  const seen = new Set([idx(c, r)]);
  let guard = 0;
  while (cells.length < size && guard++ < 30) {
    const [bc, br] = cells[rnd(cells.length)];
    const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd(4)];
    const nc = bc + d[0];
    const nr = br + d[1];
    if (inBounds(nc, nr) && !seen.has(idx(nc, nr))) {
      seen.add(idx(nc, nr));
      cells.push([nc, nr]);
    }
  }
  return cells;
}

function line(c, r, len) {
  const horizontal = Math.random() < 0.5;
  const cells = [];
  for (let i = 0; i < len; i++) cells.push(horizontal ? [c + i, r] : [c, r + i]);
  return cells;
}

// Raund o'sgan sari toshlar murakkablashadi:
//   1-3: alohida toshlar · 4-6: 2-3 toshli guruhlar · 7-9: devorlar · 10+: uzun devorlar va guruhlar
function makePiece(round) {
  const c = rnd(COLS);
  const r = rnd(ROWS);
  if (round <= 3) return [[c, r]];
  if (round <= 6) return cluster(c, r, 2 + rnd(2));
  if (round <= 9) return Math.random() < 0.65 ? line(c, r, 3 + rnd(3)) : cluster(c, r, 3);
  return Math.random() < 0.55 ? line(c, r, 4 + rnd(4)) : cluster(c, r, 3 + rnd(2));
}

// Bo'sh kataklarning hammasi avtomatchining boshlang'ich joyidan yetib boriladimi?
function stillConnected(grid, start, stoneCount) {
  const seen = new Uint8Array(COLS * ROWS);
  const q = [idx(start.c, start.r)];
  seen[q[0]] = 1;
  for (let qi = 0; qi < q.length; qi++) {
    const cur = q[qi];
    const cc = cur % COLS;
    const cr = (cur / COLS) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nc = cc + dx;
      const nr = cr + dy;
      if (!inBounds(nc, nr)) continue;
      const ni = idx(nc, nr);
      if (seen[ni] || grid[ni]) continue;
      seen[ni] = 1;
      q.push(ni);
    }
  }
  return q.length === COLS * ROWS - stoneCount;
}

export function generateStones({ round, diffKey, snakeHead, snakeDir, gunmanStart }) {
  const grid = new Uint8Array(COLS * ROWS);
  const safe = new Uint8Array(COLS * ROWS);

  const mark = (c, r, rad) => {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= rad && inBounds(c + dx, r + dy)) safe[idx(c + dx, r + dy)] = 1;
      }
    }
  };
  mark(snakeHead.c, snakeHead.r, 3);
  mark(gunmanStart.c, gunmanStart.r, 2);
  for (let i = -5; i <= 5; i++) {
    const c = snakeHead.c + snakeDir.x * i;
    const r = snakeHead.r + snakeDir.y * i;
    if (inBounds(c, r)) safe[idx(c, r)] = 1;
  }

  const target = stoneTarget(diffKey, round);
  let count = 0;
  let tries = 0;
  while (count < target && tries++ < 3000) {
    let piece = makePiece(round);
    if (count + piece.length > target) piece = piece.slice(0, target - count);
    if (!piece.every(([c, r]) => inBounds(c, r) && !grid[idx(c, r)] && !safe[idx(c, r)])) continue;
    piece.forEach(([c, r]) => { grid[idx(c, r)] = 1; });
    if (!stillConnected(grid, gunmanStart, count + piece.length)) {
      piece.forEach(([c, r]) => { grid[idx(c, r)] = 0; });
      continue;
    }
    count += piece.length;
  }
  return grid;
}
