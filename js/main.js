// Ilova: ekranlar, tugmalar, boshqaruv, sozlamalar va o'yin sikli (requestAnimationFrame).
import * as C from './config.js';
import { state, save } from './storage.js';
import { t, setLang, applyI18n } from './i18n.js';
import * as audio from './audio.js';
import { Game } from './game.js';
import { Renderer } from './render.js';

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const screens = $$('.screen');
let current = 'menu';
let selDiff = 'easy';
let startLevel = 1;
let game = null;
let paused = false;
const renderer = new Renderer($('#game-canvas'));

// ---------- Ekranlar ----------
function show(name) {
  screens.forEach((s) => s.classList.toggle('hidden', s.id !== 'screen-' + name));
  current = name;
}

// ---------- Sarlavha: piksel shrift ----------
const FONT = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
};
function drawTitle() {
  const cv = $('#title-canvas');
  const x = cv.getContext('2d');
  const px = 8;
  let ox = 0;
  x.clearRect(0, 0, cv.width, cv.height);
  x.fillStyle = '#262a1a';
  for (const ch of 'SNAKE') {
    FONT[ch].forEach((row, ry) => {
      [...row].forEach((v, cx) => { if (v === '1') x.fillRect(ox + cx * px, ry * px, px, px); });
    });
    ox += 6 * px;
  }
}

// ---------- Matnlarni yangilash ----------
function refreshTexts() {
  applyI18n();
  for (const k of Object.keys(C.DIFFICULTY)) {
    const d = C.DIFFICULTY[k];
    const el = $(`[data-meta="${k}"]`);
    if (el) el.textContent = t('meta_line', { speed: d.snakeSpeed, stones: d.stonesStart });
  }
  $('#btn-mute').textContent = state.muted ? t('mute_on') : t('mute_off');
  $$('#seg-lang button').forEach((b) => b.classList.toggle('active', b.dataset.lang === state.lang));
  $$('#seg-track button').forEach((b) => b.classList.toggle('active', Number(b.dataset.track) === state.track));
  $('#btn-mute').classList.toggle('active', state.muted);
  if (current === 'levels') buildLevels();
  lastHud = '';
  lastBanner = '';
}

function buildLevels() {
  const grid = $('#level-grid');
  grid.innerHTML = '';
  const reached = state.progress[selDiff];
  for (let n = 1; n <= C.LEVELS_PER_DIFFICULTY; n++) {
    const b = document.createElement('button');
    b.className = 'lvl';
    b.dataset.level = n;
    b.disabled = n > reached;
    b.textContent = n > reached ? '🔒' : String(n);
    grid.appendChild(b);
  }
  $('#levels-sub').textContent = `${t(selDiff)} · ${t('best_round', { n: state.bestRound[selDiff] })}`;
}

// ---------- O'yinni boshlash ----------
function hideOverlays() {
  ['#overlay-pause', '#overlay-over', '#modal-exit'].forEach((s) => $(s).classList.add('hidden'));
}

function startGame(level) {
  hideOverlays();
  startLevel = level;
  paused = false;
  show('game');
  const g = new Game(selDiff, level, {
    toast: (m) => showToast(t(m.key, { w: m.weapon ? t('weapon_' + m.weapon) : '' })),
    lost: (info) => {
      setTimeout(() => {
        if (game !== g) return;
        $('#over-score').textContent = info.score;
        $('#over-round').textContent = info.round;
        $('#over-best').textContent = info.best;
        $('#overlay-over').classList.remove('hidden');
      }, 900);
    },
  });
  game = g;
  window.__snake = { get game() { return game; } }; // sinov va nosozliklarni topish uchun
  lastHud = '';
  lastBanner = '';
  fit();
  requestAnimationFrame(fit);
}

function fit() {
  const b = $('#board');
  renderer.resize(b.clientWidth - 12, b.clientHeight - 12);
}

let toastTimer = null;
function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function setPaused(p) {
  if (!game || game.phase === 'lost') return;
  paused = p;
  game.paused = p;
  $('#overlay-pause').classList.toggle('hidden', !p);
}

// ---------- Tugmalar ----------
const actions = {
  start: () => show('difficulty'),
  settings: () => { refreshTexts(); show('settings'); },
  exit: () => $('#modal-exit').classList.remove('hidden'),
  'exit-no': () => $('#modal-exit').classList.add('hidden'),
  'exit-yes': () => {
    $('#modal-exit').classList.add('hidden');
    audio.stopMusic();
    show('bye');
    window.close(); // brauzer ko'pincha skript ochmagan oynani yopmaydi, shuning uchun "bye" ekrani ko'rsatiladi
  },
  reopen: () => { audio.startMusic(); show('menu'); },
  'back-menu': () => show('menu'),
  'back-difficulty': () => show('difficulty'),
  pause: () => setPaused(true),
  resume: () => setPaused(false),
  'to-menu': () => { game = null; paused = false; hideOverlays(); show('menu'); },
  again: () => startGame(startLevel),
  mute: () => { state.muted = !state.muted; save(); audio.applyVolumes(); refreshTexts(); },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled || b.closest('#controls')) return;
  audio.unlock();
  audio.startMusic();
  audio.sfx('click');

  if (b.dataset.action) { actions[b.dataset.action]?.(); return; }
  if (b.dataset.difficulty) { selDiff = b.dataset.difficulty; buildLevels(); show('levels'); return; }
  if (b.dataset.level) { startGame(Number(b.dataset.level)); return; }
  if (b.dataset.lang) { setLang(b.dataset.lang); refreshTexts(); return; }
  if (b.dataset.track !== undefined) { audio.setTrack(Number(b.dataset.track)); refreshTexts(); }
});

$('#vol-music').addEventListener('input', (e) => { state.musicVol = e.target.value / 100; save(); audio.unlock(); audio.applyVolumes(); });
$('#vol-sfx').addEventListener('input', (e) => { state.sfxVol = e.target.value / 100; save(); audio.unlock(); audio.applyVolumes(); });
$('#vol-sfx').addEventListener('change', () => audio.sfx('shot'));

// ---------- Boshqaruv ----------
const KEYDIR = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
};
const FIREKEYS = new Set(['Space', 'Enter', 'KeyF']);
const held = [];
let firing = false;

const addHeld = (d) => { if (!held.includes(d)) held.push(d); };
const removeHeld = (d) => { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); };
const currentDir = () => (held.length ? C.DIRS[held[held.length - 1]] : null);

window.addEventListener('keydown', (e) => {
  if (current !== 'game') return;
  if (KEYDIR[e.code] || FIREKEYS.has(e.code)) {
    e.preventDefault();
    if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
  }
  audio.unlock();
  if (KEYDIR[e.code]) addHeld(KEYDIR[e.code]);
  else if (FIREKEYS.has(e.code)) firing = true;
  else if (e.code === 'Escape' || e.code === 'KeyP') setPaused(!paused);
});
window.addEventListener('keyup', (e) => {
  if (KEYDIR[e.code]) removeHeld(KEYDIR[e.code]);
  else if (FIREKEYS.has(e.code)) firing = false;
});
window.addEventListener('blur', () => { held.length = 0; firing = false; if (current === 'game') setPaused(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && current === 'game') setPaused(true); });

// Ekrandagi tugmalar (telefon)
$$('.pad').forEach((btn) => {
  const d = btn.dataset.dir;
  const on = (e) => { e.preventDefault(); audio.unlock(); addHeld(d); btn.classList.add('on'); };
  const off = () => { removeHeld(d); btn.classList.remove('on'); };
  btn.addEventListener('pointerdown', on);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, off));
});
const fireBtn = $('#btn-fire');
fireBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); audio.unlock(); firing = true; fireBtn.classList.add('on'); });
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => fireBtn.addEventListener(ev, () => { firing = false; fireBtn.classList.remove('on'); }));

window.addEventListener('resize', () => { if (current === 'game') fit(); });

// ---------- HUD va banner ----------
let lastHud = '';
let lastBanner = '';

function updateHud() {
  const g = game;
  const key = [g.round, g.weapon, g.hits, !!g.drop, g.snake.length, g.score, state.lang].join('|');
  if (key === lastHud) return;
  lastHud = key;
  $('#hud-round').textContent = g.round;
  $('#hud-weapon-name').textContent = t('weapon_' + g.weapon);
  const next = C.WEAPONS[g.weapon].next;
  $('#hud-hits').textContent = !next ? 'MAX' : g.drop ? t('hud_drop') : '●'.repeat(g.hits) + '○'.repeat(C.HITS_PER_UPGRADE - g.hits);
  $('#hud-len').textContent = g.snake.length;
  $('#hud-score').textContent = g.score;
}

function updateBanner() {
  const g = game;
  const key = g.phase === 'ready' ? 'r' + g.round : g.phase === 'roundwon' ? 'w' + g.round : '';
  if (key === lastBanner) return;
  lastBanner = key;
  const el = $('#banner');
  if (!key) { el.classList.add('hidden'); return; }
  el.classList.remove('hidden');
  el.replaceChildren();
  const big = document.createElement('b');
  const small = document.createElement('span');
  if (g.phase === 'ready') {
    big.textContent = t('round_n', { n: g.round });
    small.textContent = t('ready');
  } else {
    big.textContent = t('round_won');
    small.textContent = t('next_round');
  }
  el.append(big, small);
}

// ---------- Asosiy sikl ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game && current === 'game') {
    if (!paused) {
      game.input.dir = currentDir();
      game.input.fire = firing;
      game.update(dt);
    }
    renderer.draw(game);
    updateHud();
    updateBanner();
  }
  requestAnimationFrame(frame);
}

// ---------- Boshlash ----------
$('#vol-music').value = Math.round(state.musicVol * 100);
$('#vol-sfx').value = Math.round(state.sfxVol * 100);
document.documentElement.lang = state.lang;
drawTitle();
refreshTexts();
show('menu');
requestAnimationFrame(frame);
