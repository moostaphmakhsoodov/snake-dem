// Chizish: canvas ustida maydon, toshlar, mevalar, ilon, avtomatchi, o'qlar va effektlar.
import { COLS, ROWS, DROP_LIFETIME } from './config.js';

const lerp = (a, b, t) => a + (b - a) * t;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.cell = 24;
  }

  // Maydon o'lchamini mavjud joyga moslaydi (butun katak o'lchamida)
  resize(w, h) {
    const cell = Math.max(10, Math.floor(Math.min(w / COLS, h / ROWS)));
    this.cell = cell;
    const dpr = window.devicePixelRatio || 1;
    const W = cell * COLS;
    const H = cell * ROWS;
    this.canvas.style.width = W + 'px';
    this.canvas.style.height = H + 'px';
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  draw(game) {
    this.drawBoard();
    this.drawStones(game.stones);
    this.drawFruits(game);
    this.drawDrop(game);
    this.drawSnake(game);
    this.drawGunman(game);
    this.drawBullets(game);
    this.drawEffects(game);
  }

  roundRect(x, y, w, h, r) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  drawBoard() {
    const { ctx, cell: s } = this;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#aad751' : '#a2d149';
        ctx.fillRect(c * s, r * s, s, s);
      }
    }
  }

  drawStones(stones) {
    const { ctx, cell: s } = this;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!stones[r * COLS + c]) continue;
        const x = c * s;
        const y = r * s;
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        this.roundRect(x + s * 0.08, y + s * 0.14, s * 0.84, s * 0.84, s * 0.24);
        ctx.fill();
        ctx.fillStyle = '#6b727b';
        this.roundRect(x + s * 0.06, y + s * 0.06, s * 0.84, s * 0.82, s * 0.24);
        ctx.fill();
        ctx.fillStyle = '#8d949d';
        this.roundRect(x + s * 0.14, y + s * 0.12, s * 0.5, s * 0.3, s * 0.15);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,44,50,0.45)';
        ctx.lineWidth = Math.max(1, s * 0.04);
        ctx.beginPath();
        ctx.moveTo(x + s * 0.55, y + s * 0.5);
        ctx.lineTo(x + s * 0.68, y + s * 0.66);
        ctx.lineTo(x + s * 0.6, y + s * 0.8);
        ctx.stroke();
      }
    }
  }

  drawFruits(game) {
    const { ctx, cell: s } = this;
    const pulse = 1 + 0.05 * Math.sin(game.time * 6);
    for (const f of game.fruits) {
      const x = (f.c + 0.5) * s;
      const y = (f.r + 0.5) * s;
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ctx.beginPath();
      ctx.ellipse(x, y + s * 0.3, s * 0.26, s * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8402a';
      ctx.beginPath();
      ctx.arc(x, y + s * 0.02, s * 0.3 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(x - s * 0.1, y - s * 0.08, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5b3a1e';
      ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.24);
      ctx.lineTo(x + s * 0.03, y - s * 0.38);
      ctx.stroke();
      ctx.fillStyle = '#3c9d2f';
      ctx.beginPath();
      ctx.ellipse(x + s * 0.12, y - s * 0.36, s * 0.12, s * 0.06, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawDrop(game) {
    const d = game.drop;
    if (!d) return;
    const { ctx, cell: s } = this;
    const x = (d.c + 0.5) * s;
    const y = (d.r + 0.5) * s;
    const bob = Math.sin(game.time * 5) * s * 0.03;
    const frac = Math.max(0, d.t / DROP_LIFETIME);

    // Qolgan vaqt halqasi
    ctx.lineWidth = Math.max(2, s * 0.09);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(x, y, s * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = frac > 0.35 ? '#ffe14d' : '#ff4d3d';
    ctx.beginPath();
    ctx.arc(x, y, s * 0.46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac);
    ctx.stroke();

    // Quti
    ctx.fillStyle = '#8a5a2b';
    this.roundRect(x - s * 0.28, y - s * 0.28 + bob, s * 0.56, s * 0.56, s * 0.08);
    ctx.fill();
    ctx.strokeStyle = '#5a3a18';
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.round(s * 0.36)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(d.type === 'pistol' ? 'P' : 'A', x, y + bob + s * 0.02);
  }

  drawSnake(game) {
    const { ctx, cell: s } = this;
    const snake = game.snake;
    const a = game.snakeAlpha;
    const pts = snake.segs.map((seg, i) => {
      const p = snake.prev[i] || snake.prev[snake.prev.length - 1] || seg;
      return { x: (lerp(p.c, seg.c, a) + 0.5) * s, y: (lerp(p.r, seg.r, a) + 0.5) * s };
    });

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Soya
    ctx.lineWidth = s * 0.7;
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y + s * 0.07) : ctx.moveTo(p.x, p.y + s * 0.07)));
    ctx.stroke();

    // Kamalak rangli tana (dumdan boshga qarab)
    for (let i = pts.length - 1; i > 0; i--) {
      ctx.strokeStyle = `hsl(${(215 + i * 26) % 360}, 78%, 55%)`;
      ctx.lineWidth = s * 0.7;
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i - 1].x, pts[i - 1].y);
      ctx.stroke();
    }

    // Zarba tekkanda ilon qizaradi
    if (game.hitFlash > 0) {
      ctx.strokeStyle = `rgba(255, 40, 40, ${Math.min(0.75, game.hitFlash * 2.5)})`;
      ctx.lineWidth = s * 0.74;
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.stroke();
    }

    // Bosh
    const h = pts[0];
    ctx.fillStyle = game.hitFlash > 0 ? '#ff5a4a' : '#3b6ef0';
    ctx.beginPath();
    ctx.arc(h.x, h.y, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    const d = snake.dir;
    const px = -d.y;
    const py = d.x;
    for (const side of [-1, 1]) {
      const ex = h.x + d.x * s * 0.1 + px * side * s * 0.17;
      const ey = h.y + d.y * s * 0.1 + py * side * s * 0.17;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(ex, ey, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(ex + d.x * s * 0.05, ey + d.y * s * 0.05, s * 0.065, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawGunman(game) {
    const { ctx, cell: s } = this;
    const g = game.gunman;
    const t = Math.min(1, g.moveT);
    const x = (lerp(g.pc, g.c, t) + 0.5) * s;
    const y = (lerp(g.pr, g.r, t) + 0.5) * s;
    const lost = game.phase === 'lost';

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, s * 0.3, s * 0.3, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    if (lost) ctx.globalAlpha = 0.35;
    ctx.rotate(Math.atan2(g.dir.y, g.dir.x));

    // Qurol (o'ng qo'lda)
    ctx.fillStyle = '#222';
    if (game.weapon === 'knife') {
      ctx.fillStyle = '#d7dde3';
      ctx.fillRect(s * 0.2, s * 0.16, s * 0.34, s * 0.07);
      ctx.fillStyle = '#4a2f18';
      ctx.fillRect(s * 0.12, s * 0.15, s * 0.1, s * 0.09);
    } else if (game.weapon === 'pistol') {
      ctx.fillRect(s * 0.18, s * 0.14, s * 0.3, s * 0.1);
      ctx.fillRect(s * 0.18, s * 0.14, s * 0.1, s * 0.18);
    } else {
      ctx.fillRect(s * 0.05, s * 0.13, s * 0.62, s * 0.1);
      ctx.fillStyle = '#4a2f18';
      ctx.fillRect(s * 0.02, s * 0.12, s * 0.16, s * 0.12);
      ctx.fillStyle = '#222';
      ctx.fillRect(s * 0.28, s * 0.2, s * 0.08, s * 0.16);
    }

    // Tana va dubulg'a (yuqoridan ko'rinish)
    ctx.fillStyle = '#4e6b2f';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.18, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e6b88a';
    ctx.beginPath();
    ctx.arc(s * 0.02, -s * 0.2, s * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#34491f';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f2f12';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawBullets(game) {
    const { ctx, cell: s } = this;
    for (const b of game.bullets) {
      const x = (b.x + 0.5) * s;
      const y = (b.y + 0.5) * s;
      ctx.strokeStyle = 'rgba(255,240,150,0.7)';
      ctx.lineWidth = s * 0.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - b.dx * s * 0.5, y - b.dy * s * 0.5);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.fillStyle = '#fff6b0';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawEffects(game) {
    const { ctx, cell: s } = this;
    for (const e of game.effects) {
      const p = 1 - e.t / e.dur;
      const x = (e.x + 0.5) * s;
      const y = (e.y + 0.5) * s;
      ctx.globalAlpha = Math.max(0, 1 - p);
      if (e.type === 'burst') {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = s * 0.12;
        ctx.beginPath();
        ctx.arc(x, y, s * (0.3 + 0.8 * p), 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffe14d';
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(x + Math.cos(ang) * s * (0.2 + 0.9 * p), y + Math.sin(ang) * s * (0.2 + 0.9 * p), s * 0.07, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (e.type === 'slash') {
        const base = Math.atan2(e.dir.y, e.dir.x);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = s * 0.12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(x - e.dir.x * s * 0.4, y - e.dir.y * s * 0.4, s * 0.8, base - 0.9 + p * 0.5, base + 0.9 - p * 0.3);
        ctx.stroke();
      } else if (e.type === 'spark') {
        ctx.fillStyle = '#ffd34d';
        for (let i = 0; i < 5; i++) {
          const ang = i * 1.3 + 0.5;
          ctx.beginPath();
          ctx.arc(x + Math.cos(ang) * s * 0.5 * p, y + Math.sin(ang) * s * 0.5 * p, s * 0.05, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (e.type === 'muzzle') {
        ctx.fillStyle = '#fff3a0';
        ctx.beginPath();
        ctx.arc(x, y, s * 0.22, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.type === 'text') {
        ctx.font = `bold ${Math.round(s * 0.7)}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = s * 0.12;
        ctx.strokeStyle = '#1b2410';
        ctx.fillStyle = '#fff';
        ctx.strokeText(e.text, x, y - p * s);
        ctx.fillText(e.text, x, y - p * s);
      }
      ctx.globalAlpha = 1;
    }
  }
}
