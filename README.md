# Snake

Brauzerda ishlaydigan o'yin: **siz avtomatchisiz, ilon esa sizning dushmaningiz.**

**▶ O'ynash:** https://moostaphmakhsoodov.github.io/snake-dem/

Telefonda ham, kompyuterda ham ochiladi. Hech narsa o'rnatish shart emas.

## Qisqacha qoidalar

- Ilon mevalarni yeb kattalashadi. Agar u sizni ushlasa, yutqazasiz.
- Ilonning **boshiga** tegsangiz, u 1 katakka kichrayadi.
- Boshga 5 ta zarba tegsa, maydonga yangi qurol (drop) tushadi. Uni 10 soniya ichida oling: pichoq → pistolet → avtomat.
- Ilon eng kichik uzunlikda yana zarba yesa, yengiladi va keyingi raund boshlanadi. Har raundda toshlar ko'payadi.

## Boshqaruv

| Harakat | Kompyuter | Telefon |
|---|---|---|
| Yurish | ← ↑ ↓ → yoki WASD | Ekrandagi strelkalar |
| Otish / zarba | Bo'sh joy | "OT" tugmasi |
| Pauza | Esc yoki P | ❚❚ tugmasi |

Telefonda ovoz eshitilmasa: ovoz qurilmada o'chirilmaganini tekshiring va o'yinning **Sozlamalar** bo'limida "Ovozsiz" yoqilmaganiga ishonch hosil qiling.

## Kompyuterda o'zingiz ishga tushirish

```bash
python3 -m http.server 8123 --bind 127.0.0.1
```

Keyin brauzerda oching: http://127.0.0.1:8123/

## Hujjatlar

- [`Architector.md`](Architector.md): o'yin arxitekturasi, menyu, qiyinlik
- [`Logic.md`](Logic.md): o'yin mantiqi va qoidalari
- [`Insturtion.md`](Insturtion.md): o'yin noldan qanday yaratilgani (texnologiyalar, funksiyalar, qoidalar)

## Sinov

```bash
node tests/simulate.mjs
```
