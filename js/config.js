// Barcha o'yin qiymatlari shu yerda. Balansni o'zgartirish uchun faqat shu faylga tegiladi.

// ---- Maydon ----
export const COLS = 12;
export const ROWS = 20;

// ---- Ilon ----
export const START_SNAKE_LEN = 5; // raund boshidagi uzunlik (zarba tegsa 5 → 4 → 3 ko'rinib turadi)
export const MIN_SNAKE_LEN = 3;   // shundan kichik bo'lmaydi; shu uzunlikda yana zarba tegsa ilon yengiladi

// ---- Qurol yangilanishi (drop) ----
export const HITS_PER_UPGRADE = 5; // ilon boshiga nechta zarba tegsa drop tushadi
export const DROP_LIFETIME = 10;   // drop maydonda necha soniya turadi

// ---- Mevalar ----
export const START_FRUITS = 3;
export const MAX_FRUITS = 5;
export const FRUIT_RESPAWN = 5; // soniya

// ---- Toshlar ----
export const MAX_STONE_RATIO = 0.35; // maydonning ko'pi bilan 35 % i tosh bo'ladi

// ---- Avtomatchi ----
export const PLAYER_SPEED = 9; // katak/soniya

// ---- Vaqtlar ----
export const READY_TIME = 1.8; // raund boshidagi "Tayyor" pauzasi
export const WIN_TIME = 2.6;   // raund yutilgandan keyingi pauza

export const LEVELS_PER_DIFFICULTY = 10;

export const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

// ---- Qiyinlik darajalari ----
// snakeSpeed: ilon tezligi (katak/soniya)
// stonesStart / stonesStep: 1-raunddagi toshlar soni va har raundda qo'shiladigan toshlar
export const DIFFICULTY = {
  easy:   { snakeSpeed: 2.5, stonesStart: 3,  stonesStep: 2 },
  medium: { snakeSpeed: 3.5, stonesStart: 6,  stonesStep: 3 },
  hard:   { snakeSpeed: 4.5, stonesStart: 10, stonesStep: 4 },
};

// Har yangi raundda ilon biroz tezlashadi (ko'pi bilan MAX_SPEED_BONUS gacha)
export const SPEED_PER_ROUND = 0.1;
export const MAX_SPEED_BONUS = 1.5;

// ---- Qurollar ----
export const WEAPONS = {
  knife:  { cooldown: 0.45, ranged: false, next: 'pistol' },
  pistol: { cooldown: 0.60, ranged: true, bulletSpeed: 22, next: 'rifle' },
  rifle:  { cooldown: 0.12, ranged: true, bulletSpeed: 28, next: null },
};
