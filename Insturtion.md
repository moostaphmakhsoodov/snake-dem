# Snake: o'yinni noldan yaratish qo'llanmasi (Insturtion)

Bu hujjat o'yin qanday yaratilganini **birinchi qadamdan ishga tushirishgacha** tushuntiradi: nimalardan foydalanildi, qaysi funksiyalar yozildi, qaysi qoidalar va qaysi mantiq bo'yicha o'yin ishlaydi, uni qayerda va qanday ishga tushirish kerak.

Reja va qoidalar: [`Architector.md`](Architector.md) (arxitektura, menyu, qiyinlik) va [`Logic.md`](Logic.md) (o'yin mantiqi). Bu fayl ularning **amalga oshirilgan** ko'rinishi.

---

## 1. Natija

**Snake**: brauzerda ishlaydigan o'yin. **O'yinchi avtomatchini boshqaradi**, ilon esa kompyuter boshqaradigan dushman.

- Ilon mevalarni yeydi va kattalashadi. Avtomatchini ushlasa yeb yuboradi, shunda o'yinchi yutqazadi.
- Avtomatchi ilon **boshiga** tegib uni kichraytiradi. Har 5 ta zarbadan keyin qurol yangilanishi (drop) tushadi: pichoq → pistolet → avtomat.
- Har raundda xaritada toshlar ko'payadi, qochishga joy kamayadi.
- Menyu: Start (qiyinlik → level), Sozlamalar (ovoz, til, musiqa), Chiqish.

---

## 2. Nimalardan foydalanildi va nega

| Texnologiya | Nima uchun |
|---|---|
| **HTML5 + CSS3** | Menyu, ekranlar, tugmalar. Hech qanday kutubxonasiz |
| **JavaScript (ES modullar)** | Butun o'yin mantiqi. Har bir mas'uliyat alohida faylda |
| **Canvas 2D** | Maydon, ilon, avtomatchi, toshlar, effektlarni chizish (rasm fayllarisiz, hammasi kod bilan chiziladi) |
| **WebAudio API** | Musiqa va effektlar sintezator orqali, ovoz fayllari kerak emas |
| **localStorage** | Sozlamalar, ochilgan levellar va rekordlarni saqlash |
| **Python `http.server`** | Mahalliy veb-server (ES modullar `file://` orqali ochilmaydi, serverdan ochish kerak) |
| **Node.js** | Faqat sinov uchun (`tests/simulate.mjs`), o'yinning o'zi Node'siz ishlaydi |

**Nega dvigatelsiz (Unity/Godot o'rniga)?** Rasmlaringiz telefon o'lchamidagi 2D o'yinni ko'rsatadi. Brauzer varianti o'rnatishsiz ishlaydi, telefonda ham ochiladi, kod oddiy va o'qish oson. Keyinchalik kerak bo'lsa, mantiqni boshqa dvigatelga ko'chirish mumkin, chunki `game.js` DOM'ga bog'liq emas.

Qurilish tizimi (npm, webpack va hokazo) **yo'q**. Fayllarni o'zgartirib, sahifani yangilash kifoya.

---

## 3. Fayllar tuzilmasi

```
Snake dem/
├── index.html            Barcha ekranlar (menyu, qiyinlik, level, sozlamalar, o'yin, oynalar)
├── css/style.css         Ko'rinish: rang, tugma, HUD, telefon tugmalari
├── js/
│   ├── config.js         Barcha raqamlar va balans (tezlik, toshlar, qurollar, vaqtlar)
│   ├── storage.js        localStorage: sozlamalar va progress
│   ├── i18n.js           Uch til: O'zbekcha, Русский, English
│   ├── audio.js          Musiqa (2 trek) va ovoz effektlari
│   ├── level.js          Toshlarni joylashtirish (generator)
│   ├── snake.js          Ilon tanasi va ilon AI'si (BFS)
│   ├── game.js           O'yin mantiqi (raund, qurol, drop, to'qnashuv)
│   ├── render.js         Canvas'ga chizish
│   └── main.js           Ekranlar, tugmalar, boshqaruv, o'yin sikli
├── tests/simulate.mjs    Brauzersiz avtomatik tekshiruv (17 ta)
├── package.json          `npm start` va `npm test` qisqa buyruqlari
├── README.md             O'quvchilar uchun qisqa tavsif va o'ynash havolasi
├── .gitignore            Git'ga kirmaydigan fayllar (.DS_Store, .claude/ va hokazo)
├── Architector.md · Logic.md · Insturtion.md
```

**Qoida:** `game.js` va `snake.js` DOM'ga tegmaydi (`document`, `window` ishlatmaydi). Shu sababli ularni brauzersiz `node` da sinab bo'ladi.

---

## 4. Ishga tushirish: o'yin yaratiladigan joy

O'yin shu papkada yaratiladi: `~/Documents/Projects/Snake dem`.

**Serverni ishga tushirish** (papka ichida):

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Keyin brauzerda oching: **http://127.0.0.1:8123/**

Yoki `package.json` orqali:

```bash
npm start
```

**Sinovlarni ishga tushirish:**

```bash
node tests/simulate.mjs
```

> **Eslatma (macOS):** `Documents` papkasi himoyalangan. Claude'ning o'rnatilgan ishga tushirgichi tizimning eski Python 3.9 dasturidan foydalanadi va papkani o'qiy olmadi (`Operation not permitted`). Shuning uchun serverni terminaldan (`python3`) ishga tushirdik. Agar server `Operation not permitted` desa: System Settings → Privacy & Security → Files & Folders (yoki Full Disk Access) da Terminal'ga ruxsat bering.

**Telefonda ko'rish:** kompyuter va telefon bitta Wi-Fi'da bo'lsa, `--bind 127.0.0.1` o'rniga `--bind 0.0.0.0` bilan ishga tushiring va telefonda `http://<kompyuter-IP>:8123/` ni oching.

---

## 5. Noldan yaratish bosqichlari (qanday tartibda qurildi)

1. **Reja:** `Architector.md` (menyu, qiyinlik, level) va `Logic.md` (qoidalar) yozildi.
2. **Texnologiya tanlandi:** HTML + JS + Canvas, qurilish tizimisiz.
3. **`config.js`:** barcha raqamlar bir joyga yig'ildi. Balansni keyin faqat shu yerda o'zgartirasiz.
4. **`storage.js`, `i18n.js`, `audio.js`:** sozlamalar, til va ovoz. O'yin mantig'idan mustaqil.
5. **`level.js`:** toshlar generatori (raund raqamiga qarab) va yo'l bog'liqligi tekshiruvi.
6. **`snake.js`:** ilon tanasi va AI (eng qisqa yo'lni topuvchi BFS algoritmi).
7. **`game.js`:** raundlar, avtomatchi harakati, qurollar, o'qlar, drop, mevalar, yutish va yutqazish.
8. **`tests/simulate.mjs`:** mantiq brauzersiz sinaldi (17 ta tekshiruv), shundan keyingina interfeysga o'tildi.
9. **`render.js`:** Canvas'ga chizish: kamalak ilon, shaxmat katakli maydon, toshlar, avtomatchi, effektlar.
10. **`index.html`, `style.css`, `main.js`:** menyu, ekranlar, tugmalar, klaviatura va telefon boshqaruvi, o'yin sikli.
11. **Sinov:** serverni ishga tushirib, telefon o'lchamida (375×812) brauzerda hamma ekran va asosiy qoida tekshirildi (6-bo'lim).
12. **Internetga chiqarish:** loyiha GitHub'ga yuklandi va GitHub Pages orqali ochildi (13-bo'lim).

---

## 6. Modullar va funksiyalar

### `config.js`: o'zgarmaslar
Maydon 12×20, `HITS_PER_UPGRADE = 5`, `DROP_LIFETIME = 10`, `MIN_SNAKE_LEN = 3`, `FRUIT_RESPAWN = 5`, `MAX_FRUITS = 5`, `MAX_STONE_RATIO = 0.35`, `PLAYER_SPEED = 9`, `DIFFICULTY` (3 daraja), `WEAPONS` (3 qurol).

### `storage.js`
| Nima | Vazifasi |
|---|---|
| `state` | Joriy sozlamalar va progress (til, ovoz, trek, ochilgan level, rekordlar) |
| `save()` | `state` ni `localStorage` ga yozadi |

### `i18n.js`
| Funksiya | Vazifasi |
|---|---|
| `t(key, vars)` | Kalit bo'yicha joriy tildagi matnni qaytaradi, `{n}` kabi o'rinlarni to'ldiradi |
| `setLang(lang)` | Tilni almashtiradi va saqlaydi |
| `applyI18n()` | `data-i18n` belgili hamma elementlar matnini yangilaydi |

### `audio.js`
| Funksiya | Vazifasi |
|---|---|
| `unlock()` | Brauzer birinchi bosishdan keyingina ovozga ruxsat beradi, shuning uchun audio shu paytda yoqiladi |
| `startMusic()` / `stopMusic()` | 32 notali tsiklni takrorlaydi (2 trek: "Retro", "Quvish") |
| `setTrack(i)` | Musiqani almashtiradi |
| `applyVolumes()` | Musiqa va effekt balandligi, "ovozsiz" holatini qo'llaydi |
| `sfx(name)` | Effekt: `click, shot, knife, hit, eat, drop, pickup, win, lost` |

### `level.js`
| Funksiya | Vazifasi |
|---|---|
| `stoneTarget(diff, round)` | Toshlar soni: `boshlang'ich + qadam × (raund − 1)`, 35 % dan oshmaydi |
| `generateStones(...)` | Toshlarni "bo'lakma-bo'lak" joylaydi. Ilon va avtomatchi boshlanish joylari atrofi bo'sh qoladi |
| `stillConnected(...)` | Har bo'lakdan keyin bo'sh kataklarning hammasiga avtomatchi joyidan yetib borish mumkinligini tekshiradi (aks holda bo'lak olib tashlanadi) |

### `snake.js`
| Nima | Vazifasi |
|---|---|
| `class Snake` | `segs` (katakchalar ro'yxati), `step(next, grow)`, `shrink()`, `occupies(c,r)`, `head` |
| `chooseSnakeStep(snake, world)` | AI: BFS bilan boshdan hamma kataklargacha masofa hisoblaydi, nishon tanlaydi va uning yo'lidagi birinchi qadamni qaytaradi |

### `game.js`: `class Game`
| Metod | Vazifasi |
|---|---|
| `startRound(n)` | Yangi raund: toshlar, ilon (5 katak), avtomatchi (pichoq bilan), 3 ta meva |
| `update(dt)` | Har kadrda: faza (`ready → playing → roundwon / lost`), avtomatchi, o'qlar, ilon, drop, mevalar |
| `updateGunman(dt)` | Tugmalar bo'yicha katakma-katak harakat, qarash yo'nalishi, dropni olish |
| `tryFire()` | Pichoq: oldinga va ikki yon-old katakka yoy bo'ylab zarba. Pistolet/avtomat: o'q chiqaradi. Har qurolning o'z pauzasi bor |
| `headVisual()` / `isHeadAt(x,y,r)` | Ilon boshining **ekranda ko'rinadigan** joyi va "nuqta boshga tegdimi?" tekshiruvi (mantiqiy katak yoki ko'rinadigan bosh doirasi) |
| `updateBullets(dt)` | O'q katak-katak uchadi. Tosh yoki tanaga tegsa to'xtaydi, **boshga** tegsa `hitHead()` |
| `hitHead()` | +10 ball, ilon −1 katak, hisoblagich +1. Eng kichik uzunlikda bo'lsa `winRound()` |
| `spawnDrop()` / `pickDrop()` / `updateDrop()` | Drop tushishi (ilondan ≥4 katak uzoqqa), olinishi, 10 soniyalik taymer |
| `stepSnake()` | AI qadamini bajaradi: avtomatchini yesa `lose()`, mevani yesa +1 katak, dropni yesa drop yo'qoladi |
| `winRound()` / `lose()` | Ball va rekordni saqlaydi, hodisa yuboradi |

`Game` tashqi dunyo bilan faqat **hodisalar** (`hooks`) orqali gaplashadi: `roundstart`, `roundwon`, `lost`, `toast`.

### `render.js`: `class Renderer`
`resize(w,h)` maydonni ekranga moslaydi. `draw(game)` ketma-ket chizadi: maydon → toshlar → mevalar → drop → ilon → avtomatchi → o'qlar → effektlar. Ilon va avtomatchi harakati **interpolyatsiya** bilan silliq ko'rinadi.

### `main.js`
`show(name)` ekran almashtiradi, `startGame(level)` o'yinni boshlaydi, `actions` tugmalar xatti-harakati, `updateHud()` / `updateBanner()` yuqori panel va "Raund N" yozuvi, `frame()` asosiy sikl (`requestAnimationFrame`), `drawTitle()` piksel shriftli "SNAKE" sarlavhasi.

---

## 7. O'yin qoidalari (amalda ishlaydigan)

| Qoida | Qanday |
|---|---|
| Kim kim | O'yinchi = avtomatchi, ilon = AI dushman |
| Yutqazish | Ilon boshi avtomatchi turgan katakka kirsa |
| Ilon o'sishi | Har meva +1 katak |
| Ilon kichrayishi | Faqat boshiga zarba tegsa, −1 katak. Tanaga tekkan o'q ta'sir qilmaydi |
| O'z tanasi | Ilon o'zi bilan to'qnashmaydi (AI o'z tanasini aylanib o'tadi) |
| Raund g'alabasi | Ilon 3 katakka tushganda yana boshiga zarba tegsa, ilon yengiladi → keyingi raund |
| Qurollar | Har raund **pichoq**da boshlanadi. 5 zarba → **pistolet** dropi. Yana 5 zarba → **avtomat** dropi |
| Drop | Maydonda 10 soniya turadi. Avtomatchi bossa oladi. Ilon yesa yoki vaqt tugasa yo'qoladi |
| Toshlar | Raund o'sgan sari ko'payadi va murakkablashadi (alohida → guruh → devor), maydonning 35 % idan oshmaydi |
| Mevalar | Har 5 soniyada yangisi chiqadi (maydonda ko'pi bilan 5 ta), o'yin hech qachon "mevasiz" tugamaydi |
| Ball | Boshga zarba +10, raund yutilsa +100 × raund raqami |

### Qiyinlik darajalari

| | Easy | Medium | Hard |
|---|---|---|---|
| Ilon tezligi (katak/s) | 2.5 | 3.5 | 4.5 |
| 1-raund toshlari | 3 | 6 | 10 |
| Har raundda qo'shiladigan | +2 | +3 | +4 |
| Ilon AI | Faqat mevalarga intiladi | Avtomatchi 6 qadam ichida bo'lsa unga buriladi | Meva, drop va avtomatchini birdek ta'qib qiladi |

Har raundda ilon tezligi yana **+0.1 katak/s** oshadi (eng ko'pi bilan +1.5). Avtomatchi tezligi 9 katak/s.

### Qurollar

| Qurol | Qanday ishlaydi | Pauza |
|---|---|---|
| Pichoq | Oldinga va ikki yon-old katakka yoy bo'ylab zarba (slash animatsiyasidek) | 0.45 s |
| Pistolet | O'q to'g'ri chiziq bo'ylab uchadi (22 katak/s) | 0.60 s |
| Avtomat | Tez-tez otadi (28 katak/s) | 0.12 s |

---

## 8. Asosiy mantiq qanday ishlaydi

**O'yin sikli** (`main.js → frame`): har kadrda `game.update(dt)` chaqiriladi, keyin `renderer.draw(game)`. `dt` 0.05 sekunddan oshirilmaydi, shuning uchun sahifa to'xtab qolsa ham o'yin "sakramaydi".

**Ilon harakati:** ilon doimiy vaqt oralig'ida (`1 / tezlik`) bir katak yuradi. Har qadamda AI quyidagini qiladi:
1. Boshdan boshlab **BFS** (kenglik bo'yicha qidiruv) bilan hamma kataklargacha masofani hisoblaydi. Toshlar va ilonning o'z tanasi to'siq.
2. Qiyinlik darajasiga qarab nishon tanlaydi (meva / avtomatchi / drop).
3. Nishongacha eng qisqa yo'lning birinchi qadamini qaytaradi. Nishon bo'lmasa to'g'ri yuradi yoki bo'sh qo'shni katakka buriladi.

**Toshlar generatori:** raund raqamiga qarab bo'lak turini tanlaydi (1–3: bitta tosh; 4–6: 2–3 toshli guruh; 7–9: devor; 10+: uzun devor). Har bo'lak qo'yilgandan keyin **bog'liqlik tekshiriladi**: bo'sh kataklarning hammasiga avtomatchi joyidan yetib borish mumkin bo'lishi shart. Shu sababli hech bir meva yoki drop devor ortida qolib ketmaydi.

**O'q:** har kadrda bo'laklab (0.4 katak qadam) uchadi, shuning uchun tez o'q ham ilonni "sakrab o'tib" ketmaydi. Qaysi katakka kirsa o'sha yerda tekshiriladi: tosh, ilon boshi, ilon tanasi.

**Silliq ko'rinish:** o'yin mantig'ida ilon katakdan katakka sakraydi. Ekranda esa oldingi va yangi joy orasida `lerp` (silliq o'tish) qilib chiziladi.

**Saqlash:** `progress[daraja]` yetib borilgan raund raqamini saqlaydi, level tanlash ekrani shu bo'yicha ochiq/yopiq (🔒) ko'rsatadi.

---

## 9. Boshqaruv

| Harakat | Klaviatura | Telefon |
|---|---|---|
| Yurish | ← ↑ ↓ → yoki WASD | Ekrandagi strelka tugmalari |
| Otish / zarba | Bo'sh joy (yoki Enter, F). Ushlab tursangiz davomli | "OT" tugmasi |
| Pauza | Esc yoki P | ❚❚ tugmasi |

Oyna fokusni yo'qotsa o'yin avtomatik **pauzaga** tushadi.

---

## 10. Tekshiruvlar

**Avtomatik** (`node tests/simulate.mjs`, 17 ta, hammasi o'tdi):
- Toshlar soni formulaga mos, bo'sh kataklar bog'langan, boshlanish joylari bo'sh (3 daraja × 7 raund).
- 5 zarbadan keyin pistolet dropi tushadi, 10 soniyadan keyin yo'qoladi.
- Drop olinsa qurol yangilanadi. Avtomatdan keyin yangi drop tushmaydi.
- Ilon dropni yesa, drop yo'qoladi.
- Boshga zarba −1 katak. Tanaga tekkan o'q ta'sir qilmaydi.
- Zarba tegsa ilon 5 → 4 → 3 ga kichrayadi, 3 da yana zarba tegsa raund tugaydi, keyingi raund pichoq va 5 katak bilan boshlanadi.
- Ilon tezligi: easy 2.5, medium 3.5, hard 4.5 katak/s.
- Pichoq oldinga va yon-old kataklarga uradi, 2 katak narida urmaydi.
- Zarba ilon boshining ekrandagi ko'rinadigan joyi bo'yicha ham tekshiriladi.
- Meva +1 katak. Ilon avtomatchini yesa yutqazish.
- 3 daraja × 6000 kadr tasodifiy o'ynash, xatosiz.

**Brauzerda** (telefon o'lchami 375×812, konsolda xato yo'q): menyu → qiyinlik → level → o'yin; klaviatura bilan yurish va otish; drop va taymer halqasi; pauza va davom etish; raund yutish bannerlari va yangi raundda ko'proq toshlar; yutqazish oynasi; til va musiqa almashtirish; chiqish tasdiqlash oynasi; level qulfi.

**Tekshirilmagan:** haqiqiy telefonda sensorli boshqaruv va ovozni quloq bilan eshitib ko'rish (men ovozni eshita olmayman).

---

## 11. Men qabul qilgan qarorlar (o'zgartirish mumkin)

`Logic.md` dagi ochiq savollarga javob bo'lmagani uchun quyidagicha hal qildim:

| Savol | Qaror |
|---|---|
| Level va raund orasidagi bog'liqlik | **Level = boshlang'ich raund.** Raund yutilsa keyingi raund boshlanadi va keyingi level ochiladi. Raundlar 10 dan keyin ham davom etadi |
| Avtomatchi harakati | Katakma-katak, tugma ushlab turilsa davomli (9 katak/s) |
| Ilon dropni yesa | O'smaydi, faqat drop yo'qoladi |
| Drop turganda zarbalar | Hisoblagichga qo'shilmaydi (drop tugagach yana 5 zarba kerak) |
| Ilon tanasi | Avtomatchi uchun devor, lekin yemaydi. Faqat boshi yeydi |
| Keyingi raundda ilon | 5 katakdan boshlaydi |
| Mevalar | Har 5 soniyada qayta paydo bo'ladi |
| Chiqish tugmasi | Brauzer odatda `window.close()` ni bloklaydi, shuning uchun "O'yin yopildi" ekrani ko'rsatiladi |

Balansni o'zgartirish: `js/config.js` ni oching, raqamni tahrir qiling, sahifani yangilang (Cmd+R).

---

## 12. Keyingi qadamlar

1. O'yinni haqiqiy telefonda sinab ko'rish va boshqaruv qulayligini baholash (surish/joystik varianti).
2. Balansni sinash: ilon tezligi pasaytirildi (2.5 / 3.5 / 4.5), avtomatchi 9 katak/s. Hard rejim endi yengil bo'lib qolmadimi, o'ynab ko'rish kerak.
3. Boshqa ishtirokchi qo'shish yoki ilon turlari (masalan, tezroq ilon).
4. Ball jadvali (High Scores) ekrani. Rekordlar allaqachon saqlanyapti, ekrani yo'q.
5. Rasmli (sprite) grafika va haqiqiy ovoz fayllari.

---

## 13. GitHub va internetda ochish (o'quvchilar uchun)

**Jonli havola:** https://moostaphmakhsoodov.github.io/snake-dem/
**Kod:** https://github.com/moostaphmakhsoodov/snake-dem

### Nega GitHub Pages
O'yin faqat statik fayllardan iborat (HTML, CSS, JS), serverda hech narsa hisoblanmaydi. GitHub Pages shunday fayllarni bepul va HTTPS bilan beradi, o'quvchilar telefonida ham ochiladi. Bitta shart: **bepul akkauntda repozitoriy ochiq (public) bo'lishi kerak**.

### Qanday qilindi
1. Papkada git repozitoriy ochildi va birinchi commit qilindi:
   ```bash
   git init -b main && git add -A && git commit -m "Snake"
   ```
2. GitHub'da ochiq repozitoriy yaratildi (`gh` buyrug'i bilan, brauzersiz):
   ```bash
   gh repo create snake-dem --public --source . --remote origin
   ```
3. Kod yuklandi:
   ```bash
   git push -u origin main
   ```
4. GitHub Pages yoqildi (manba: `main` shoxining ildizi):
   ```bash
   gh api -X POST repos/moostaphmakhsoodov/snake-dem/pages -f "source[branch]=main" -f "source[path]=/"
   ```
5. Sayt qurilishi kutildi (taxminan 1 daqiqa), holatini ko'rish:
   ```bash
   gh api repos/moostaphmakhsoodov/snake-dem/pages/builds/latest --jq .status
   ```
   `built` bo'lgach havola ochiladi.
6. Jonli havolada o'yin tekshirildi: menyu, o'yin boshlanishi, avtomatchi harakati, konsolda xato yo'q.

### Nima uchun ishlaydi
Hamma fayl yo'llari **nisbiy** (`css/style.css`, `js/main.js`), shuning uchun sayt `/snake-dem/` ichki yo'lida ham ishlayveradi. ES modullar HTTPS orqali muammosiz yuklanadi.

### O'zgartirish kiritgandan keyin yangilash
```bash
git add -A && git commit -m "Nima o'zgargani" && git push
```
`main` shoxiga yuklangach, sayt 1 daqiqa ichida yangilanadi. Agar o'quvchida eski versiya ko'rinsa, sahifani qayta yuklash (telefonda: sahifani pastga tortish yoki brauzer keshini tozalash) kifoya.

### E'tibor bering
- **Rekord va progress qurilmada saqlanadi.** Har bir o'quvchining ochilgan levellari, rekordi va sozlamalari faqat o'zining telefonida (`localStorage`) turadi. Umumiy reyting yo'q.
- **Repozitoriy ochiq**, `Architector.md`, `Logic.md` va `Insturtion.md` ham hamma uchun ko'rinadi.
- **SSH emas, HTTPS.** Bu kompyuterdagi SSH kaliti boshqa GitHub akkauntga ulangan, shuning uchun yuklash `gh` dagi kirish orqali HTTPS bilan qilindi (`origin` manzili `https://github.com/...`). Terminalda parol so'rasa, bir marta `gh auth setup-git` ni ishga tushiring.
- **Telefonda ovoz.** Brauzerlar ovozni birinchi bosishdan keyingina yoqadi, shuning uchun musiqa menyudagi birinchi tugma bosilganda boshlanadi.

---

## 14. O'zgarishlar tarixi

### 2026-12-17: ilon tezligi va zarba aniqligi

O'yinni sinab ko'rgandan keyin ikki muammo topildi.

**1. Ilon juda tez edi.** Barcha darajalarda tezlik 2 baravar pasaytirildi (`config.js`): easy 5 → **2.5**, medium 7 → **3.5**, hard 9 → **4.5** katak/s. Raund o'sganda tezlashish ham yarmiga tushdi (+0.2 → +0.1, chegara +3 → +1.5). Brauzerda o'lchab tekshirildi: easy'da 4 soniyada 10 qadam = 2.5 katak/s.

**2. Avtomatchi ilon boshiga zarba bera olmayotgandek edi.** Sababi bir nechta edi:
- Zarba faqat ilonning **mantiqiy** katagiga tekshirilardi, ekranda ko'rinadigan bosh esa undan bir oz orqada edi. Ko'zga tegib turgan zarba o'tmasdi.
- Pichoq **faqat bitta katakka** urardi, ilon boshi esa har 0.2 soniyada katak almashtirardi.
- Sinov (to'g'ri yo'lakda turib, otish tugmasi bosilgan holda): pichoq **42 %**, pistolet **38 %** hollarda tegardi.

Tuzatish (`game.js`):
- `isHeadAt()` zarbani ilonning **ko'rinadigan** joyi bo'yicha ham tekshiradi (o'q uchun radius 0.6 katak).
- Pichoq oldinga va **ikki yon-old katakka** yoy bo'ylab uradi.
- Natija (tezlik pasayishi bilan birga): pichoq **100 %**, pistolet **93 %**.

**3. Zarba tegsa ilon kichrayishi ko'rinmasdi.** Ilon raundni 3 katakdan boshlardi, bu esa eng kichik uzunlikning o'zi edi: birinchi zarba ilonni kichraytirmay, raundni tugatib qo'yardi. Endi ilon **5 katakdan** boshlaydi, shuning uchun 5 → 4 → 3 kichrayishi ko'rinadi. Qo'shimcha: zarba tekkanda ilon 0.35 soniya qizaradi, "−1" yozuvi chiqadi.
