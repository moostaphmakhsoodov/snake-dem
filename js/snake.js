// Ilon: tana va uning sun'iy intellekti (AI).
import { COLS, ROWS, MIN_SNAKE_LEN } from './config.js';
import { idx, inBounds } from './level.js';

const DIRS4 = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export class Snake {
  constructor(c, r, len, dir) {
    this.dir = { ...dir };
    this.segs = [];
    for (let i = 0; i < len; i++) this.segs.push({ c: c - dir.x * i, r: r - dir.y * i });
    this.prev = this.segs.map((s) => ({ ...s })); // silliq animatsiya uchun oldingi joylar
  }

  get head() { return this.segs[0]; }
  get length() { return this.segs.length; }

  occupies(c, r) {
    return this.segs.some((s) => s.c === c && s.r === r);
  }

  // Bir katak oldinga. grow=true bo'lsa meva yeyilgan: dum joyida qoladi, ilon 1 katak uzayadi.
  step(next, grow) {
    this.prev = this.segs.map((s) => ({ ...s }));
    this.dir = { x: next.c - this.head.c, y: next.r - this.head.r };
    this.segs.unshift({ c: next.c, r: next.r });
    if (!grow) this.segs.pop();
  }

  hold() {
    this.prev = this.segs.map((s) => ({ ...s }));
  }

  // Boshga zarba tegsa dum 1 katakka qisqaradi.
  shrink() {
    if (this.segs.length > MIN_SNAKE_LEN) this.segs.pop();
  }
}

function pickBest(list, score) {
  let best = null;
  for (const c of list) if (!best || score(c) < score(best)) best = c;
  return best;
}

// Ilonning keyingi katagini tanlaydi.
//   1) BFS bilan boshdan barcha kataklargacha masofani hisoblaydi (toshlar va o'z tanasi to'siq).
//   2) Qiyinlik darajasiga qarab nishon tanlaydi: meva / avtomatchi / drop.
//   3) Nishongacha eng qisqa yo'lning birinchi qadamini qaytaradi.
export function chooseSnakeStep(snake, world) {
  const { stones, fruits, gunman, drop, diffKey } = world;
  const N = COLS * ROWS;
  const head = snake.head;
  const hi = idx(head.c, head.r);

  // Dum bo'sh deb hisoblanadi (u siljib ketadi). Bo'yin va tana to'siq.
  const body = new Uint8Array(N);
  for (let i = 1; i < snake.segs.length - 1; i++) body[idx(snake.segs[i].c, snake.segs[i].r)] = 1;

  const dist = new Int16Array(N).fill(-1);
  const first = new Int16Array(N).fill(-1);
  const order = shuffled(DIRS4);
  dist[hi] = 0;
  const q = [hi];
  for (let qi = 0; qi < q.length; qi++) {
    const cur = q[qi];
    const cc = cur % COLS;
    const cr = (cur / COLS) | 0;
    for (const d of order) {
      const nc = cc + d.x;
      const nr = cr + d.y;
      if (!inBounds(nc, nr)) continue;
      const ni = idx(nc, nr);
      if (dist[ni] >= 0 || stones[ni] || body[ni]) continue;
      dist[ni] = dist[cur] + 1;
      first[ni] = cur === hi ? ni : first[cur];
      q.push(ni);
    }
  }

  const fruitCand = [];
  for (const f of fruits) {
    const i = idx(f.c, f.r);
    if (dist[i] > 0) fruitCand.push({ i, d: dist[i], w: 1 });
  }
  const gi = idx(gunman.c, gunman.r);
  const gunmanCand = dist[gi] > 0 ? { i: gi, d: dist[gi], w: 0.7 } : null;
  let dropCand = null;
  if (drop) {
    const di = idx(drop.c, drop.r);
    if (dist[di] > 0) dropCand = { i: di, d: dist[di], w: 1.1 };
  }

  let target = null;
  if (diffKey === 'easy') {
    // Faqat mevalarga intiladi; avtomatchini tasodifan yo'lida uchrasa yeydi.
    target = pickBest(fruitCand, (c) => c.d);
  } else if (diffKey === 'medium') {
    // Avtomatchi 6 qadam ichida bo'lsa unga burilishi mumkin.
    target = gunmanCand && gunmanCand.d <= 6 ? gunmanCand : pickBest(fruitCand, (c) => c.d);
  } else {
    // Qiyin: meva, avtomatchi va dropni teng ta'qib qiladi, avtomatchiga ustunlik beradi.
    const all = [...fruitCand];
    if (gunmanCand) all.push(gunmanCand);
    if (dropCand) all.push(dropCand);
    target = pickBest(all, (c) => c.d * c.w);
  }

  if (target) {
    const f = first[target.i];
    return { c: f % COLS, r: (f / COLS) | 0 };
  }

  // Nishon yo'q: to'g'ri yuradi yoki bo'sh qo'shni katakka buriladi.
  const options = [];
  for (const d of order) {
    const nc = head.c + d.x;
    const nr = head.r + d.y;
    if (!inBounds(nc, nr)) continue;
    const ni = idx(nc, nr);
    if (stones[ni] || body[ni]) continue;
    options.push({ c: nc, r: nr, straight: d.x === snake.dir.x && d.y === snake.dir.y });
  }
  if (!options.length) return null;
  options.sort((a, b) => Number(b.straight) - Number(a.straight));
  return { c: options[0].c, r: options[0].r };
}
