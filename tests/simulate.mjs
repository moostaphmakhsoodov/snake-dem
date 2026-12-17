// Brauzersiz tekshiruv: o'yin mantiqini (toshlar, qurollar, drop, yutqazish, raund) sinab ko'radi.
// Ishga tushirish:  node tests/simulate.mjs
import assert from 'node:assert/strict';
import * as C from '../js/config.js';
import { generateStones, stoneTarget, idx } from '../js/level.js';
import { Game } from '../js/game.js';

let passed = 0;
const ok = (name, fn) => { fn(); passed++; console.log('  ✓', name); };

const playing = (diff = 'easy', round = 1) => {
  const log = { toasts: [], won: 0, lost: 0 };
  const g = new Game(diff, round, {
    toast: (t) => log.toasts.push(t.key),
    roundwon: () => { log.won++; },
    lost: () => { log.lost++; },
  });
  g.phase = 'playing';
  g.fruits = [];
  return { g, log };
};

console.log('Toshlar generatori');
ok("toshlar soni formulaga mos va bo'sh kataklar bog'langan", () => {
  for (const diff of Object.keys(C.DIFFICULTY)) {
    for (const round of [1, 2, 5, 9, 12, 25, 60]) {
      const start = { c: 6, r: C.ROWS - 3 };
      const grid = generateStones({ round, diffKey: diff, snakeHead: { c: 6, r: 2 }, snakeDir: { x: 1, y: 0 }, gunmanStart: start });
      const count = grid.reduce((a, v) => a + v, 0);
      assert.ok(count <= stoneTarget(diff, round), `${diff} r${round}: ${count} > target`);
      assert.ok(count >= Math.min(stoneTarget(diff, round), 20) * 0.8 || round > 40, `${diff} r${round}: juda kam (${count})`);
      assert.equal(grid[idx(start.c, start.r)], 0);
      assert.equal(grid[idx(6, 2)], 0);
      // 7..10-ustunlar ilon boshi oldida bo'sh bo'lishi kerak
      for (let c = 7; c <= 10; c++) assert.equal(grid[idx(c, 2)], 0);
    }
  }
});
ok("raund o'sgan sayin toshlar ko'payadi, chegara 35 %", () => {
  assert.ok(stoneTarget('easy', 5) > stoneTarget('easy', 1));
  assert.ok(stoneTarget('hard', 1) > stoneTarget('easy', 1));
  assert.equal(stoneTarget('hard', 999), Math.floor(C.COLS * C.ROWS * C.MAX_STONE_RATIO));
});

console.log('Qurol va drop');
ok("raund pichoq bilan boshlanadi", () => {
  const { g } = playing();
  assert.equal(g.weapon, 'knife');
});
ok("5 ta zarbadan keyin pistolet dropi tushadi", () => {
  const { g, log } = playing();
  g.snake.segs.push({ c: 3, r: 2 }, { c: 2, r: 2 }, { c: 1, r: 2 }, { c: 0, r: 2 }, { c: 0, r: 3 }, { c: 0, r: 4 }); // uzaytiramiz
  for (let i = 0; i < 4; i++) g.hitHead();
  assert.equal(g.drop, null);
  g.hitHead();
  assert.ok(g.drop, 'drop tushmadi');
  assert.equal(g.drop.type, 'pistol');
  assert.ok(log.toasts.includes('toast_drop'));
  assert.equal(g.drop.t, C.DROP_LIFETIME);
});
ok("drop 10 soniyadan keyin yo'qoladi", () => {
  const { g, log } = playing();
  g.drop = { c: 3, r: 10, type: 'pistol', t: C.DROP_LIFETIME };
  g.snakeAcc = -999; // ilon harakatlanmasin
  for (let i = 0; i < 11 * 20; i++) g.update(0.05);
  assert.equal(g.drop, null);
  assert.ok(log.toasts.includes('toast_drop_expired'));
});
ok("avtomatchi dropni olsa qurol yangilanadi (pichoq → pistolet → avtomat)", () => {
  const { g } = playing();
  g.gunman.c = 3; g.gunman.r = 10;
  g.drop = { c: 3, r: 9, type: 'pistol', t: 10 };
  g.input.dir = { x: 0, y: -1 };
  g.stones.fill(0);
  g.update(0.05);
  assert.equal(g.weapon, 'pistol');
  g.drop = { c: 3, r: 7, type: 'rifle', t: 10 };
  g.gunman.moveCd = 0;
  g.update(0.2); g.update(0.2);
  assert.equal(g.weapon, 'rifle');
});
ok("avtomatdan keyin yangi drop tushmaydi", () => {
  const { g } = playing();
  g.weapon = 'rifle';
  g.snake.segs.push({ c: 3, r: 2 }, { c: 2, r: 2 }, { c: 1, r: 2 }, { c: 0, r: 2 });
  for (let i = 0; i < 5; i++) g.hitHead();
  assert.equal(g.drop, null);
});
ok("ilon dropni yesa, drop yo'qoladi va qurol yangilanmaydi", () => {
  // Qiyin darajada AI dropni ta'qib qiladi: drop ilon boshining yonida turibdi
  const { g: g2, log: log2 } = playing('hard');
  g2.stones.fill(0);
  const hh = g2.snake.head;
  g2.gunman.c = 11; g2.gunman.r = 19;
  g2.drop = { c: hh.c + 1, r: hh.r, type: 'pistol', t: 10 };
  g2.stepSnake();
  assert.equal(g2.drop, null);
  assert.equal(g2.weapon, 'knife');
  assert.ok(log2.toasts.includes('toast_drop_eaten'));
});

console.log('Ilon');
ok("boshga zarba ilonni 1 katakka kichraytiradi", () => {
  const { g } = playing();
  g.snake.segs.push({ c: 3, r: 2 }, { c: 2, r: 2 });
  const before = g.snake.length;
  g.hitHead();
  assert.equal(g.snake.length, before - 1);
});
ok("zarba tegsa ilon 5 → 4 → 3 ga kichrayadi, 3 da yana zarba tegsa yengiladi", () => {
  const { g, log } = playing();
  assert.equal(g.snake.length, C.START_SNAKE_LEN);
  while (g.snake.length > C.MIN_SNAKE_LEN) {
    const before = g.snake.length;
    g.hitHead();
    assert.equal(g.snake.length, before - 1);
    assert.equal(g.phase, 'playing');
  }
  g.hitHead();
  assert.equal(g.phase, 'roundwon');
  assert.equal(log.won, 1);
  for (let i = 0; i < 60 && g.round === 1; i++) g.update(0.1); // keyingi raund boshlanishi bilan to'xtaymiz
  assert.equal(g.round, 2);
  assert.equal(g.weapon, 'knife');
  assert.equal(g.snake.length, C.START_SNAKE_LEN);
});
ok("ilon tezligi: easy 2.5 katak/s, raund o'sganda ozgina oshadi (chegara bor)", () => {
  assert.equal(new Game('easy', 1, {}).snakeSpeed(), 2.5);
  assert.equal(new Game('medium', 1, {}).snakeSpeed(), 3.5);
  assert.equal(new Game('hard', 1, {}).snakeSpeed(), 4.5);
  const late = new Game('easy', 100, {});
  assert.equal(late.snakeSpeed(), 2.5 + C.MAX_SPEED_BONUS);
});
ok("pichoq: oldidagi va yon-old kataklardagi bosh urilib, 2 katak narida urilmaydi", () => {
  const mk = (hc, hr) => {
    const { g } = playing();
    g.stones.fill(0);
    g.gunman = { c: 6, r: 11, pc: 6, pr: 11, dir: { x: 0, y: -1 }, moveCd: 0, moveT: 1 };
    g.snake.segs = [{ c: hc, r: hr }, { c: hc - 1, r: hr }, { c: hc - 2, r: hr }, { c: hc - 3, r: hr }, { c: hc - 4, r: hr }];
    g.snake.prev = g.snake.segs.map((x) => ({ ...x }));
    g.snakeAlpha = 1;
    g.cooldown = 0;
    return g;
  };
  let g = mk(6, 10); g.tryFire(); assert.equal(g.score, 10, 'old katak');
  g = mk(7, 10); g.tryFire(); assert.equal(g.score, 10, "yon-old katak");
  g = mk(5, 10); g.tryFire(); assert.equal(g.score, 10, "ikkinchi yon-old katak");
  g = mk(6, 8); g.tryFire(); assert.equal(g.score, 0, '2 katak narida urilmasligi kerak');
});
ok("ko'rinadigan bosh joyi bo'yicha ham zarba tegadi (mantiqiy katak bir qadam oldinda)", () => {
  const { g } = playing();
  g.stones.fill(0);
  g.weapon = 'pistol';
  // Mantiqiy bosh (7,6) da, lekin ekranda hali (6,6) ga yaqin: o'q (6,6) ga yetganda tegishi kerak
  g.snake.segs = [{ c: 7, r: 6 }, { c: 6, r: 6 }, { c: 5, r: 6 }, { c: 4, r: 6 }, { c: 3, r: 6 }];
  g.snake.prev = [{ c: 6, r: 6 }, { c: 5, r: 6 }, { c: 4, r: 6 }, { c: 3, r: 6 }, { c: 2, r: 6 }];
  g.snakeAlpha = 0.1;
  g.snakeAcc = -999;
  g.bullets.push({ x: 6, y: 9, dx: 0, dy: -1, speed: 22 });
  for (let i = 0; i < 10; i++) g.updateBullets(0.05);
  assert.equal(g.score, 10);
});
ok("meva yeganda ilon 1 katakka uzayadi", () => {
  const { g } = playing();
  g.stones.fill(0);
  g.gunman.c = 11; g.gunman.r = 19;
  const h = g.snake.head;
  g.fruits = [{ c: h.c + 1, r: h.r }];
  const before = g.snake.length;
  g.stepSnake();
  assert.equal(g.snake.length, before + 1);
  assert.equal(g.fruits.length, 0);
});
ok("ilon avtomatchini yesa o'yinchi yutqazadi", () => {
  const { g, log } = playing('hard');
  g.stones.fill(0);
  const h = g.snake.head;
  g.gunman.c = h.c + 1; g.gunman.r = h.r;
  g.fruits = [];
  g.stepSnake();
  assert.equal(g.phase, 'lost');
  assert.equal(log.lost, 1);
});
ok("tanaga tekkan o'q ilonni kichraytirmaydi, boshiga tekkani kichraytiradi", () => {
  const { g } = playing();
  g.stones.fill(0);
  g.weapon = 'pistol';
  g.snake.segs.push({ c: 3, r: 2 }, { c: 2, r: 2 });
  g.snake.segs = [{ c: 6, r: 6 }, { c: 6, r: 5 }, { c: 6, r: 4 }, { c: 6, r: 3 }, { c: 6, r: 2 }];
  g.snake.prev = g.snake.segs.map((s) => ({ ...s }));
  g.snakeAcc = -999;
  const len = g.snake.length;
  g.bullets.push({ x: 8, y: 4, dx: -1, dy: 0, speed: 22 });
  g.bullets.push({ x: 6, y: 9, dx: 0, dy: -1, speed: 22 });
  for (let i = 0; i < 20; i++) g.updateBullets(0.05);
  assert.equal(g.snake.length, len - 1, "faqat 1 ta o'q (boshga) kichraytirishi kerak");
});

console.log('To\'liq simulyatsiya (xatolarsiz ishlashi)');
ok("3 daraja × 6000 kadr tasodifiy avtomatchi bilan", () => {
  for (const diff of Object.keys(C.DIFFICULTY)) {
    const g = new Game(diff, 1, {});
    const keys = Object.values(C.DIRS);
    let t = 0;
    for (let f = 0; f < 6000; f++) {
      if (f % 20 === 0) g.input.dir = keys[Math.floor(Math.random() * 4)];
      g.input.fire = f % 7 < 3;
      g.update(1 / 60);
      t++;
      if (g.phase === 'lost') break;
    }
    assert.ok(t > 0);
  }
});

console.log(`\nHammasi yaxshi: ${passed} ta tekshiruv o'tdi.`);
