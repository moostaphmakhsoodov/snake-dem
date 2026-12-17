// Ovoz: tashqi fayllarsiz, WebAudio yordamida sintezator. Musiqa (2 ta trek) va effektlar.
import { state, save } from './storage.js';

let ctx = null;
let musicGain = null;
let sfxGain = null;
let timer = null;
let nextTime = 0;
let step = 0;

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// Har bir trek 32 ta sakkizdan bir nota. 0 = pauza. Raqamlar MIDI nota raqami.
const TRACKS = [
  { // 0: "Retro", sokin
    bpm: 112, leadType: 'square',
    lead: [72, 0, 76, 0, 79, 0, 76, 0, 74, 0, 77, 0, 81, 0, 77, 0, 72, 0, 76, 0, 79, 0, 84, 0, 83, 0, 79, 0, 76, 0, 0, 0],
    bass: [48, 0, 0, 0, 55, 0, 0, 0, 50, 0, 0, 0, 57, 0, 0, 0, 48, 0, 0, 0, 55, 0, 0, 0, 43, 0, 0, 0, 50, 0, 0, 0],
  },
  { // 1: "Quvish", tez va keskin
    bpm: 148, leadType: 'sawtooth',
    lead: [69, 0, 72, 69, 0, 76, 0, 72, 71, 0, 74, 71, 0, 77, 0, 74, 69, 0, 72, 69, 0, 76, 0, 79, 77, 0, 76, 0, 72, 0, 69, 0],
    bass: [45, 0, 45, 0, 45, 0, 45, 0, 47, 0, 47, 0, 47, 0, 47, 0, 45, 0, 45, 0, 45, 0, 45, 0, 41, 0, 41, 0, 43, 0, 43, 0],
  },
];

export function unlock() {
  if (typeof window === 'undefined') return;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    musicGain.connect(ctx.destination);
    sfxGain.connect(ctx.destination);
    applyVolumes();
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function applyVolumes() {
  if (!ctx) return;
  musicGain.gain.value = state.muted ? 0 : state.musicVol * 0.16;
  sfxGain.gain.value = state.muted ? 0 : state.sfxVol * 0.35;
}

function note(m, time, dur, type, vol) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = midi(m);
  g.gain.setValueAtTime(0.0001, time);
  g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  o.connect(g);
  g.connect(musicGain);
  o.start(time);
  o.stop(time + dur + 0.02);
}

function schedule() {
  const tr = TRACKS[state.track] || TRACKS[0];
  const dur = 60 / tr.bpm / 2;
  while (nextTime < ctx.currentTime + 0.25) {
    const i = step % 32;
    if (tr.lead[i]) note(tr.lead[i], nextTime, dur * 0.9, tr.leadType, 0.5);
    if (tr.bass[i]) note(tr.bass[i], nextTime, dur * 1.8, 'triangle', 0.8);
    nextTime += dur;
    step++;
  }
}

export function startMusic() {
  if (!ctx || timer) return;
  nextTime = ctx.currentTime + 0.05;
  step = 0;
  timer = setInterval(schedule, 60);
}

export function stopMusic() {
  if (timer) clearInterval(timer);
  timer = null;
}

export function setTrack(i) {
  state.track = i;
  save();
  step = 0;
  if (ctx) nextTime = ctx.currentTime + 0.05;
}

// ---- Effektlar ----
function blip({ f, to = f, dur = 0.1, type = 'square', vol = 0.6, delay = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g);
  g.connect(sfxGain);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export function sfx(name) {
  if (!ctx || state.muted) return;
  switch (name) {
    case 'click': blip({ f: 520, to: 700, dur: 0.05, vol: 0.3 }); break;
    case 'shot': blip({ f: 900, to: 120, dur: 0.12, type: 'sawtooth', vol: 0.5 }); break;
    case 'knife': blip({ f: 340, to: 90, dur: 0.09, type: 'square', vol: 0.4 }); break;
    case 'hit': blip({ f: 240, to: 90, dur: 0.16, type: 'square', vol: 0.7 }); break;
    case 'eat': blip({ f: 520, to: 920, dur: 0.1, vol: 0.4 }); break;
    case 'drop':
      blip({ f: 660, dur: 0.1, type: 'triangle' });
      blip({ f: 880, dur: 0.14, type: 'triangle', delay: 0.1 });
      break;
    case 'pickup':
      [523, 659, 784, 1047].forEach((f, i) => blip({ f, dur: 0.1, delay: i * 0.07, vol: 0.5 }));
      break;
    case 'lost': blip({ f: 420, to: 50, dur: 0.9, type: 'sawtooth', vol: 0.7 }); break;
    case 'win':
      [392, 523, 659, 784, 1047].forEach((f, i) => blip({ f, dur: 0.16, delay: i * 0.09, vol: 0.5 }));
      break;
    default: break;
  }
}
