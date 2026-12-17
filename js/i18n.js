// Ko'p tillilik: O'zbekcha, Русский, English.
import { state, save } from './storage.js';

const DICT = {
  uz: {
    menu_start: 'Start', menu_settings: 'Sozlamalar', menu_exit: 'Chiqish', back: 'Orqaga',
    difficulty_title: 'Qiyinlik darajasi', easy: 'Oson', medium: "O'rta", hard: 'Qiyin',
    meta_line: 'Ilon tezligi {speed} · Toshlar {stones}',
    level_title: 'Levelni tanlang', best_round: 'Eng yaxshi raund: {n}',
    settings_title: 'Sozlamalar', music_volume: 'Musiqa ovozi', sfx_volume: 'Effektlar ovozi',
    language: 'Til', music_track: 'Musiqa', track1: 'Retro', track2: 'Quvish',
    mute_on: 'Ovozsiz: ha', mute_off: "Ovozsiz: yo'q", mute: 'Ovozni o\'chirish',
    exit_title: 'Chiqish', exit_text: "Chindan o'yindan chiqmoqchimisiz?", yes: 'Ha', no: "Yo'q",
    bye: "O'yin yopildi. Bu oynani yopishingiz mumkin.", bye_again: 'Qayta ochish',
    hud_round: 'Raund', hud_len: 'Ilon', hud_score: 'Ball', hud_drop: 'DROP!', fire: 'OT',
    weapon_knife: 'Pichoq', weapon_pistol: 'Pistolet', weapon_rifle: 'Avtomat',
    ready: "Tayyor bo'ling…", round_n: 'Raund {n}', round_won: 'Ilon yengildi!', next_round: 'Keyingi raund boshlanmoqda…',
    paused: 'Pauza', resume: 'Davom etish', to_menu: 'Menyuga',
    game_over: 'Yutqazdingiz', eaten: 'Ilon sizni yeb yubordi.',
    score: 'Ball', round_reached: 'Raund', best: 'Rekord', play_again: "Qayta o'ynash",
    toast_drop: "Drop tushdi: {w}! 10 soniya ichida oling", toast_pick: 'Yangi qurol: {w}',
    toast_drop_eaten: 'Ilon dropni yedi! Qurol yo\'qoldi', toast_drop_expired: "Drop yo'qoldi",
    hint_keys: "Harakat: ← ↑ ↓ → yoki WASD · Otish: Bo'sh joy · Pauza: Esc",
  },
  ru: {
    menu_start: 'Старт', menu_settings: 'Настройки', menu_exit: 'Выход', back: 'Назад',
    difficulty_title: 'Сложность', easy: 'Легко', medium: 'Средне', hard: 'Сложно',
    meta_line: 'Скорость змеи {speed} · Камни {stones}',
    level_title: 'Выберите уровень', best_round: 'Лучший раунд: {n}',
    settings_title: 'Настройки', music_volume: 'Громкость музыки', sfx_volume: 'Громкость эффектов',
    language: 'Язык', music_track: 'Музыка', track1: 'Ретро', track2: 'Погоня',
    mute_on: 'Без звука: да', mute_off: 'Без звука: нет', mute: 'Выключить звук',
    exit_title: 'Выход', exit_text: 'Вы действительно хотите выйти из игры?', yes: 'Да', no: 'Нет',
    bye: 'Игра закрыта. Эту вкладку можно закрыть.', bye_again: 'Открыть снова',
    hud_round: 'Раунд', hud_len: 'Змея', hud_score: 'Очки', hud_drop: 'ДРОП!', fire: 'ОГОНЬ',
    weapon_knife: 'Нож', weapon_pistol: 'Пистолет', weapon_rifle: 'Автомат',
    ready: 'Приготовьтесь…', round_n: 'Раунд {n}', round_won: 'Змея побеждена!', next_round: 'Следующий раунд начинается…',
    paused: 'Пауза', resume: 'Продолжить', to_menu: 'В меню',
    game_over: 'Вы проиграли', eaten: 'Змея съела вас.',
    score: 'Очки', round_reached: 'Раунд', best: 'Рекорд', play_again: 'Играть снова',
    toast_drop: 'Выпал дроп: {w}! Заберите за 10 секунд', toast_pick: 'Новое оружие: {w}',
    toast_drop_eaten: 'Змея съела дроп! Оружие потеряно', toast_drop_expired: 'Дроп исчез',
    hint_keys: 'Движение: ← ↑ ↓ → или WASD · Стрельба: Пробел · Пауза: Esc',
  },
  en: {
    menu_start: 'Start', menu_settings: 'Settings', menu_exit: 'Exit', back: 'Back',
    difficulty_title: 'Difficulty', easy: 'Easy', medium: 'Medium', hard: 'Hard',
    meta_line: 'Snake speed {speed} · Stones {stones}',
    level_title: 'Choose a level', best_round: 'Best round: {n}',
    settings_title: 'Settings', music_volume: 'Music volume', sfx_volume: 'Effects volume',
    language: 'Language', music_track: 'Music', track1: 'Retro', track2: 'Chase',
    mute_on: 'Mute: on', mute_off: 'Mute: off', mute: 'Mute',
    exit_title: 'Exit', exit_text: 'Do you really want to leave the game?', yes: 'Yes', no: 'No',
    bye: 'The game is closed. You can close this tab.', bye_again: 'Open again',
    hud_round: 'Round', hud_len: 'Snake', hud_score: 'Score', hud_drop: 'DROP!', fire: 'FIRE',
    weapon_knife: 'Knife', weapon_pistol: 'Pistol', weapon_rifle: 'Rifle',
    ready: 'Get ready…', round_n: 'Round {n}', round_won: 'Snake defeated!', next_round: 'Next round is starting…',
    paused: 'Paused', resume: 'Resume', to_menu: 'Menu',
    game_over: 'You lost', eaten: 'The snake ate you.',
    score: 'Score', round_reached: 'Round', best: 'Best', play_again: 'Play again',
    toast_drop: 'Drop landed: {w}! Grab it within 10 s', toast_pick: 'New weapon: {w}',
    toast_drop_eaten: 'The snake ate the drop! Weapon lost', toast_drop_expired: 'The drop vanished',
    hint_keys: 'Move: ← ↑ ↓ → or WASD · Fire: Space · Pause: Esc',
  },
};

export const LANGS = Object.keys(DICT);

export function t(key, vars = {}) {
  const s = (DICT[state.lang] && DICT[state.lang][key]) || DICT.en[key] || key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
}

export function setLang(lang) {
  if (!DICT[lang]) return;
  state.lang = lang;
  save();
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export function applyI18n(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}
