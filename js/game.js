// O'yin mantiqi: raundlar, avtomatchi, qurollar, drop, mevalar, to'qnashuvlar.
// Bu fayl DOM bilan ishlamaydi: tashqi dunyo bilan faqat `hooks` (hodisalar) orqali gaplashadi.
import * as C from './config.js';
import { generateStones, idx, inBounds } from './level.js';
import { Snake, chooseSnakeStep } from './snake.js';
import { state, save } from './storage.js';
import * as audio from './audio.js';

const rnd = (n) => Math.floor(Math.random() * n);

export class Game {
  // hooks: { roundstart(n), roundwon(info), lost(info), toast({key, weapon}) }
  constructor(diffKey, startRound, hooks = {}) {
    this.diffKey = diffKey;
    this.diff = C.DIFFICULTY[diffKey];
    this.hooks = hooks;
    this.score = 0;
    this.time = 0;
    this.paused = false;
    this.input = { dir: null, fire: false };
    this.startRound(startRound);
  }

  emit(name, data) {
    if (this.hooks[name]) this.hooks[name](data);
  }

  // ---------- Raund ----------
  startRound(n) {
    this.round = n;
    const snakeStart = { c: 6, r: 2 };
    const snakeDir = { x: 1, y: 0 };
    const gunStart = { c: 6, r: C.ROWS - 3 };

    this.stones = generateStones({ round: n, diffKey: this.diffKey, snakeHead: snakeStart, snakeDir, gunmanStart: gunStart });
    this.snake = new Snake(snakeStart.c, snakeStart.r, C.START_SNAKE_LEN, snakeDir);
    this.gunman = { c: gunStart.c, r: gunStart.r, pc: gunStart.c, pr: gunStart.r, dir: { x: 0, y: -1 }, moveCd: 0, moveT: 1 };

    this.weapon = 'knife';   // har raund pichoq bilan boshlanadi
    this.hits = 0;           // boshga tekkan zarbalar (drop uchun)
    this.cooldown = 0;
    this.fruits = [];
    this.drop = null;
    this.bullets = [];
    this.effects = [];
    this.fruitTimer = 0;
    this.snakeAcc = 0;
    this.snakeAlpha = 1;
    for (let i = 0; i < C.START_FRUITS; i++) this.spawnFruit();

    this.phase = 'ready';
    this.phaseT = C.READY_TIME;

    // Raunddagi eng katta level'ni eslab qolamiz (level tanlash ekrani uchun)
    state.progress[this.diffKey] = Math.max(state.progress[this.diffKey], n);
    state.bestRound[this.diffKey] = Math.max(state.bestRound[this.diffKey], n);
    save();
    this.emit('roundstart', n);
  }

  winRound() {
    this.phase = 'roundwon';
    this.phaseT = C.WIN_TIME;
    this.bullets = [];
    this.score += 100 * this.round;
    state.progress[this.diffKey] = Math.max(state.progress[this.diffKey], this.round + 1);
    state.best[this.diffKey] = Math.max(state.best[this.diffKey], this.score);
    save();
    audio.sfx('win');
    this.emit('roundwon', { round: this.round, score: this.score });
  }

  lose() {
    this.phase = 'lost';
    this.bullets = [];
    state.best[this.diffKey] = Math.max(state.best[this.diffKey], this.score);
    save();
    audio.sfx('lost');
    this.emit('lost', { score: this.score, round: this.round, best: state.best[this.diffKey] });
  }

  // ---------- Yordamchilar ----------
  snakeSpeed() {
    return this.diff.snakeSpeed + Math.min(C.MAX_SPEED_BONUS, C.SPEED_PER_ROUND * (this.round - 1));
  }

  // Ilon boshining EKRANDA ko'rinadigan joyi (mantiqiy joy bilan oldingi joy orasida silliq o'tish).
  // Zarba aynan shu ko'rinadigan joyga qarab tekshiriladi, shunda "ko'zga tegdi, lekin o'tmadi" bo'lmaydi.
  headVisual() {
    const s = this.snake;
    const h = s.segs[0];
    const p = s.prev[0] || h;
    return { x: p.c + (h.c - p.c) * this.snakeAlpha, y: p.r + (h.r - p.r) * this.snakeAlpha };
  }

  // (x, y) nuqta ilon boshiga tegadimi? Mantiqiy katak yoki ko'rinadigan bosh doirasi (radius, katak birligida)
  isHeadAt(x, y, radius) {
    const h = this.snake.head;
    if (Math.round(x) === h.c && Math.round(y) === h.r) return true;
    const v = this.headVisual();
    return Math.hypot(v.x - x, v.y - y) < radius;
  }

  isFree(c, r) {
    if (!inBounds(c, r) || this.stones[idx(c, r)]) return false;
    if (this.snake.occupies(c, r)) return false;
    if (this.gunman.c === c && this.gunman.r === r) return false;
    if (this.drop && this.drop.c === c && this.drop.r === r) return false;
    return !this.fruits.some((f) => f.c === c && f.r === r);
  }

  walkable(c, r) {
    return inBounds(c, r) && !this.stones[idx(c, r)] && !this.snake.occupies(c, r);
  }

  randomFreeCell(accept = () => true) {
    for (let i = 0; i < 300; i++) {
      const c = rnd(C.COLS);
      const r = rnd(C.ROWS);
      if (this.isFree(c, r) && accept(c, r)) return { c, r };
    }
    return null;
  }

  addEffect(e) {
    this.effects.push({ ...e, t: e.dur, dur: e.dur });
  }

  // ---------- Asosiy yangilanish ----------
  update(dt) {
    if (this.paused) return;
    this.time += dt;
    this.hitFlash = Math.max(0, (this.hitFlash || 0) - dt);
    this.effects = this.effects.filter((e) => (e.t -= dt) > 0);

    if (this.phase === 'ready') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.phase = 'playing';
      return;
    }
    if (this.phase === 'roundwon') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) this.startRound(this.round + 1);
      return;
    }
    if (this.phase !== 'playing') return;

    this.cooldown = Math.max(0, this.cooldown - dt);
    this.updateGunman(dt);
    if (this.input.fire) this.tryFire();
    this.updateBullets(dt);
    this.updateSnake(dt);
    this.updateDrop(dt);
    this.updateFruits(dt);
  }

  // ---------- Avtomatchi ----------
  updateGunman(dt) {
    const g = this.gunman;
    g.moveCd = Math.max(0, g.moveCd - dt);
    g.moveT = Math.min(1, g.moveT + dt * C.PLAYER_SPEED * 1.4);
    const d = this.input.dir;
    if (!d) return;
    g.dir = d; // qarash yo'nalishi darhol o'zgaradi (devorga qarab ham)
    if (g.moveCd > 0) return;
    const nc = g.c + d.x;
    const nr = g.r + d.y;
    if (!this.walkable(nc, nr)) return;
    g.pc = g.c;
    g.pr = g.r;
    g.c = nc;
    g.r = nr;
    g.moveT = 0;
    g.moveCd = 1 / C.PLAYER_SPEED;
    if (this.drop && this.drop.c === g.c && this.drop.r === g.r) this.pickDrop();
  }

  tryFire() {
    if (this.cooldown > 0) return;
    const w = C.WEAPONS[this.weapon];
    const g = this.gunman;
    this.cooldown = w.cooldown;
    if (!w.ranged) {
      // Pichoq: faqat qarama-qarshi turgan katakka zarba
      const tc = g.c + g.dir.x;
      const tr = g.r + g.dir.y;
      audio.sfx('knife');
      this.addEffect({ type: 'slash', x: tc, y: tr, dir: g.dir, dur: 0.18 });
      // Pichoq oldinga va ikki yon-old katakka "yoy" bo'ylab zarba beradi (slash animatsiyasidek)
      const px = -g.dir.y;
      const py = g.dir.x;
      const zone = [[tc, tr], [tc + px, tr + py], [tc - px, tr - py]];
      if (zone.some(([zc, zr]) => this.isHeadAt(zc, zr, 0.7))) this.hitHead();
    } else {
      audio.sfx('shot');
      this.bullets.push({
        x: g.c + g.dir.x * 0.55, y: g.r + g.dir.y * 0.55,
        dx: g.dir.x, dy: g.dir.y, speed: w.bulletSpeed,
      });
      this.addEffect({ type: 'muzzle', x: g.c + g.dir.x * 0.6, y: g.r + g.dir.y * 0.6, dur: 0.08 });
    }
  }

  // ---------- O'qlar ----------
  updateBullets(dt) {
    for (const b of this.bullets) {
      let dist = b.speed * dt;
      while (dist > 0 && !b.dead && this.phase === 'playing') {
        const s = Math.min(0.4, dist);
        b.x += b.dx * s;
        b.y += b.dy * s;
        dist -= s;
        const c = Math.round(b.x);
        const r = Math.round(b.y);
        if (!inBounds(c, r)) { b.dead = true; break; }
        if (this.stones[idx(c, r)]) {
          this.addEffect({ type: 'spark', x: b.x, y: b.y, dur: 0.25 });
          b.dead = true;
        } else if (this.isHeadAt(b.x, b.y, 0.6)) {
          b.dead = true;
          this.hitHead();
        } else if (this.snake.occupies(c, r)) {
          // Tanaga tekkan o'q ilonni kichraytirmaydi
          this.addEffect({ type: 'spark', x: b.x, y: b.y, dur: 0.25 });
          b.dead = true;
        }
      }
    }
    this.bullets = this.bullets.filter((b) => !b.dead);
  }

  // Ilon boshiga zarba tegdi
  hitHead() {
    if (this.phase !== 'playing') return;
    const h = this.snake.head;
    this.score += 10;
    this.hitFlash = 0.35; // ilon qizarib "og'riydi"
    this.addEffect({ type: 'burst', x: h.c, y: h.r, dur: 0.4 });
    audio.sfx('hit');

    // Ilon eng kichik uzunlikda bo'lsa va yana zarba tegsa, ilon yengiladi
    if (this.snake.length <= C.MIN_SNAKE_LEN) {
      this.winRound();
      return;
    }
    this.snake.shrink();
    this.addEffect({ type: 'text', x: h.c, y: h.r, text: '-1', dur: 0.7 });

    // Drop hisoblagichi: drop turgan paytda zarbalar sanalmaydi
    if (!this.drop && C.WEAPONS[this.weapon].next) {
      this.hits++;
      if (this.hits >= C.HITS_PER_UPGRADE) this.spawnDrop();
    }
  }

  // ---------- Drop ----------
  spawnDrop() {
    const type = C.WEAPONS[this.weapon].next;
    if (!type) return;
    const head = this.snake.head;
    const far = (c, r) => Math.abs(c - head.c) + Math.abs(r - head.r) >= 4;
    const cell = this.randomFreeCell(far) || this.randomFreeCell();
    if (!cell) return;
    this.drop = { c: cell.c, r: cell.r, type, t: C.DROP_LIFETIME };
    this.hits = 0;
    audio.sfx('drop');
    this.emit('toast', { key: 'toast_drop', weapon: type });
  }

  pickDrop() {
    this.weapon = this.drop.type;
    this.addEffect({ type: 'burst', x: this.gunman.c, y: this.gunman.r, dur: 0.4 });
    this.drop = null;
    this.hits = 0;
    audio.sfx('pickup');
    this.emit('toast', { key: 'toast_pick', weapon: this.weapon });
  }

  updateDrop(dt) {
    if (!this.drop) return;
    this.drop.t -= dt;
    if (this.drop.t <= 0) {
      this.drop = null;
      this.hits = 0;
      this.emit('toast', { key: 'toast_drop_expired' });
    }
  }

  // ---------- Mevalar ----------
  spawnFruit() {
    const cell = this.randomFreeCell();
    if (cell) this.fruits.push(cell);
  }

  updateFruits(dt) {
    this.fruitTimer += dt;
    if (this.fruitTimer >= C.FRUIT_RESPAWN) {
      this.fruitTimer = 0;
      if (this.fruits.length < C.MAX_FRUITS) this.spawnFruit();
    }
  }

  // ---------- Ilon ----------
  updateSnake(dt) {
    const iv = 1 / this.snakeSpeed();
    this.snakeAcc += dt;
    let guard = 0;
    while (this.snakeAcc >= iv && this.phase === 'playing' && guard++ < 3) {
      this.snakeAcc -= iv;
      this.stepSnake();
    }
    this.snakeAlpha = Math.min(1, this.snakeAcc / (iv * 0.7));
  }

  stepSnake() {
    const world = {
      stones: this.stones, fruits: this.fruits, gunman: this.gunman,
      drop: this.drop, diffKey: this.diffKey,
    };
    const next = chooseSnakeStep(this.snake, world);
    if (!next) { this.snake.hold(); return; }

    const g = this.gunman;
    if (next.c === g.c && next.r === g.r) {
      this.snake.step(next, false);
      this.snakeAlpha = 1;
      this.lose(); // ilon avtomatchini yedi
      return;
    }

    let grow = false;
    const fi = this.fruits.findIndex((f) => f.c === next.c && f.r === next.r);
    if (fi >= 0) {
      this.fruits.splice(fi, 1);
      grow = true; // har meva = +1 katak
      audio.sfx('eat');
    }
    if (this.drop && this.drop.c === next.c && this.drop.r === next.r) {
      this.addEffect({ type: 'burst', x: next.c, y: next.r, dur: 0.4 });
      this.drop = null; // ilon dropni yedi: avtomatchi qurolni yo'qotadi
      this.hits = 0;
      this.emit('toast', { key: 'toast_drop_eaten' });
    }
    this.snake.step(next, grow);
    this.snakeAlpha = 0;
  }
}
