// Sozlamalar va progressni brauzerning localStorage ida saqlaydi.

const KEY = 'snake-dem-v1';

const DEFAULTS = {
  lang: 'uz',
  musicVol: 0.6,
  sfxVol: 0.8,
  track: 0,
  muted: false,
  progress: { easy: 1, medium: 1, hard: 1 },  // ochilgan eng katta level (= yetib borilgan raund)
  best: { easy: 0, medium: 0, hard: 0 },      // eng yuqori ball
  bestRound: { easy: 1, medium: 1, hard: 1 }, // eng yuqori raund
};

function merge(base, extra) {
  const out = Array.isArray(base) ? [...base] : { ...base };
  for (const k of Object.keys(extra || {})) {
    if (!(k in base)) continue;
    if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) out[k] = merge(base[k], extra[k]);
    else out[k] = extra[k];
  }
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return merge(DEFAULTS, raw ? JSON.parse(raw) : {});
  } catch {
    return merge(DEFAULTS, {});
  }
}

export const state = load();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* saqlab bo'lmasa ham o'yin ishlayveradi */
  }
}
