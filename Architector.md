# Snake: o'yin arxitekturasi

> Holat: **1-qoralama** (menyu, qiyinlik darajalari va level zonalari).
> Belgilar: ✅ qaror qilingan · 🟡 taxminiy, tasdiqlash kerak · ❓ ochiq savol

---

## 1. O'yin g'oyasi

Klassik **Snake (ilon)** o'yini, lekin yangi turda: o'yinchi **avtomatchi qahramonni** boshqaradi, ilon esa uning **dushmani** (kompyuter boshqaradi). Maqsad o'yinni oddiy "olma yeb o'sish" dan chiqarib, qiziqarli va yangi tajribaga aylantirish.

**Asosiy tamoyillar**

- ✅ **O'yinchi: avtomatchi. Dushman: ilon (AI).** O'yin mantiqi batafsil `Logic.md` da.
- ✅ Oddiy boshqaruv, oson o'rganiladi, lekin o'ynash qiyin.
- ✅ Qiyinlik **ikki o'qda** o'sadi: tanlangan daraja (easy / medium / hard) va level raqami.
- ✅ Maydondagi **toshlar** har level'da va har darajada ko'payib, o'yinchi uchun qiyinlikni oshiradi.
- 🟡 Platforma: telefon, **vertikal (portrait)** ekran (ilova rasmlariga qarab).

---

## 2. Vizual uslub

Ilova rasmlariga asoslangan:

| Element | Tavsif |
|---|---|
| Menyu foni | To'q yashil-zaytun rang (`#7C9A44` atrofida) |
| Sarlavha | Piksel shriftli **Snake** yozuvi, to'q rangda |
| Menyu tugmalari | Yumaloq (pill) shakl, to'q (`#262A1A` atrofida) rang, oq matn |
| O'yin maydoni | Ochiq yashil **shaxmat katakli** fon (2 xil yashil tus) |
| Ilon | Yumaloq, **kamalak gradientli** tana (ko'k → yashil → sariq → qizil), ko'k bosh, katta ko'zlar |
| Meva | Qizil olma, ustida kichik yashil barg |

> Menyudagi rang va shakl o'yin ichidagi uslubdan farq qilmasligi kerak, ya'ni bitta dizayn tizimi bo'lsin.

---

## 3. Ekranlar va navigatsiya

```
                    ┌──────────────┐
                    │  Asosiy menyu │
                    └──────┬───────┘
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
    [ Start ]         [ Settings ]         [ Exit ]
        │                  │                  │
        ▼                  ▼                  ▼
 Qiyinlik tanlash    Sozlamalar ekrani   Tasdiqlash oynasi
 (easy/medium/hard)   • Ovoz               "Chiqasizmi?"
        │             • Til                    │
        ▼             • Musiqa                 ▼
  Level tanlash                         O'yindan chiqish
        │
        ▼
    O'yin maydoni
        │
        ▼
 Level tugadi / Game Over
 (qayta o'ynash · keyingi level · menyuga qaytish)
```

---

## 4. Asosiy menyu

Uchta tugma, yuqoridan pastga:

| № | Tugma | Vazifasi |
|---|---|---|
| 1 | **Start** | O'yinni boshlash. Qiyinlik tanlash ekraniga o'tadi |
| 2 | **Settings** | Sozlamalar ekranini ochadi |
| 3 | **Exit** | O'yindan chiqish (avval tasdiqlash so'raladi 🟡) |

> Ilova rasmidagi `New Game / High Scores / Settings / About` tugmalari o'rniga sizning ro'yxatingiz: `Start / Settings / Exit`. High Scores va About keyinroq qo'shilishi mumkin ❓.

### 4.1. Start oqimi

1. **Start** bosiladi.
2. **Qiyinlik tanlanadi:** `Easy` / `Medium` / `Hard`.
3. **Level tanlanadi** (tanlangan daraja ichidagi levellar ro'yxati).
4. O'yin boshlanadi.

### 4.2. Settings ekrani

| Bo'lim | Tarkibi |
|---|---|
| **Ovoz** | Musiqa balandligi (slayder), effektlar balandligi (slayder), "ovozsiz" tugmasi 🟡 |
| **Til** | Til tanlash ro'yxati: O'zbekcha, Русский, English 🟡 |
| **Musiqa** | O'yin uchun **1-2 ta** fon musiqasi orasidan tanlash (tinglab ko'rish tugmasi bilan) |

Sozlamalar qurilmada saqlanadi va keyingi ochilganda tiklanadi.

### 4.3. Exit

Tasdiqlash oynasi chiqadi ("Chindan chiqmoqchimisiz?" · Ha / Yo'q), "Ha" bosilsa ilova yopiladi.

---

## 5. Qiyinlik darajalari

Daraja o'yin **tezligi** va **to'siqlar miqdori**ni belgilaydi. Raqamlar boshlang'ich taxmin, o'yin sinovida o'zgartiriladi 🟡.

| Parametr | Easy | Medium | Hard |
|---|---|---|---|
| Ilon tezligi (katak/soniya) | 2.5 | 3.5 | 4.5 |
| 1-leveldagi toshlar soni | 3 | 6 | 10 |
| Har levelda qo'shiladigan toshlar | +2 | +3 | +4 |
| Ilon AI agressivligi | Past | O'rta | Yuqori |

---

## 6. Level zonalari

### 6.1. Maydon

- Maydon **to'rtburchak katak setka**: taxminan **12 × 20** katak (vertikal ekranga mos) 🟡.
- Ilon (AI) katakdan katakka yuradi, burilishlar 90° (rasmdagidek silliq burilish animatsiyasi bilan).
- Ilon avtomatchini yesa, o'yinchi **yutqazadi**. Ilon o'z tanasiga to'qnashmaydi.
- Toshlar ilon va avtomatchi uchun o'tib bo'lmaydigan to'siq, o'q ham toshdan o'tmaydi.

### 6.2. Level tanlash ekrani

- Levellar setka ko'rinishida raqamlangan tugmalar (masalan, har darajada **10 level**) 🟡.
- Holatlari: 🔒 yopiq · ▶ ochiq · ⭐ yulduzlar bilan tugatilgan.
- Keyingi level oldingisi tugagandan keyin ochiladi.

### 6.3. Toshlar (to'siqlar)

Toshlar zonaning asosiy qiyinlashtiruvchi elementi.

**Formula:**

```
toshlar_soni = boshlang'ich_soni(daraja) + qadam(daraja) × (level − 1)
chegara: maydon katak sonining ~35 % idan oshmaydi 🟡 (oxirgi raundlarda avtomatchi uchun qochish joyi deyarli qolmasligi kerak)
```

**Level o'sgan sayin toshlar nafaqat ko'payadi, balki murakkablashadi:**

| Levellar | Toshlarning joylashuvi |
|---|---|
| 1–3 | Alohida, tarqoq toshlar |
| 4–6 | Ikki-uch toshli guruhlar, tor yo'laklar paydo bo'ladi |
| 7–9 | Uzun devorlar, burilishli yo'laklar |
| 10 | "Labirint" ko'rinishidagi joylashuv (final level) |

**Qoidalar:**

1. Tosh ilonning **boshlang'ich joyi va yo'nalishi** oldiga qo'yilmaydi (kamida 4 katak bo'sh).
2. Har bir tosh joylashuvi **tekshiriladi**: olmaga boradigan yo'l doim bo'lishi kerak (yo'l qidirish algoritmi bilan), aks holda joylashuv qayta tuziladi.
3. Olma toshning ustiga yoki to'liq o'rab olingan joyga tushmaydi.
4. Level tuzilmasi **qo'lda tayyorlangan shablonlar** yoki **generator** (daraja va level raqamidan) orqali beriladi ❓.

---

## 7. O'yin obyektlari

| Obyekt | Vazifasi | Holat |
|---|---|---|
| **Avtomatchi** | **O'yinchi** boshqaradi. Qurollari: pichoq → pistolet → avtomat | ✅ |
| **Ilon** | **AI** boshqaradi. Dushman: mevalarni yeydi, avtomatchini yeyishi mumkin | ✅ |
| **Meva (olma)** | Ilonni 1 katakka uzaytiradi. Ilon hammasini yeyishga intiladi | ✅ |
| **Tosh** | Qo'zg'almas to'siq, raund sari ko'payadi | ✅ |
| **Drop** | 5 ta zarbadan keyin tushadigan qurol qutisi, 10 soniya turadi | ✅ |

### 7.1. Avtomatchi va ilon

Rollar aniqlandi, to'liq qoidalar `Logic.md` da:

- O'yinchi avtomatchini boshqaradi, uning vazifasi ilonga yedirmaslik va ilon **boshiga** tegish.
- Ilon boshiga zarba tegsa, ilon 1 katakka kichrayadi. Har 5 zarbadan keyin qurol yangilanishi (drop) tushadi.
- Ilon avtomatchini yesa, o'yinchi yutqazadi.

---

## 8. Dasturiy arxitektura (taklif)

Dvigatel hali tanlanmagan ❓, shuning uchun modullar dvigatelga bog'liq bo'lmagan holda ajratildi:

```
Game
├── Core
│   ├── GameLoop          (tick: ilon tezligiga qarab)
│   ├── StateMachine      (Menu → Difficulty → LevelSelect → Playing → GameOver)
│   └── EventBus          (modullar orasidagi xabarlar)
├── Screens (UI)
│   ├── MainMenu · DifficultyScreen · LevelSelectScreen
│   ├── SettingsScreen    (Ovoz · Til · Musiqa)
│   └── ExitDialog
├── Gameplay
│   ├── Grid              (maydon, kataklar, to'qnashuv tekshiruvi)
│   ├── Snake             (tana, yo'nalish, o'sish)
│   ├── Apple             (paydo bo'lish qoidalari)
│   ├── Obstacles         (toshlar, LevelGenerator, yo'l tekshiruvi)
│   ├── Gunman            (o'yinchi: harakat, hujum, qurollar)
│   ├── SnakeAI           (yo'l qidirish, mevalar va avtomatchini ta'qib qilish)
│   └── Drop              (qurol qutisi, 10 soniya taymer)
├── Data
│   ├── DifficultyConfig  (5-bo'limdagi jadval)
│   ├── LevelData         (levellar, yulduzlar, ochilgan holat)
│   └── SaveSystem        (sozlamalar va progress)
└── Services
    ├── AudioManager      (musiqa, effektlar, ovoz balandligi)
    └── Localization      (uz / ru / en matnlar)
```

**Asosiy qoida:** qiyinlik qiymatlari kodda emas, **konfiguratsiya fayllarida** (`DifficultyConfig`) turadi, shunda balansni kodga tegmasdan sozlash mumkin.

---

## 9. Ochiq savollar

1. ❓ Raund va mevalar qoidalari hal qilindi. Qolgan ochiq savollar `Logic.md` ning 10-bo'limida.
2. ❓ Platforma va dvigatel (mobil? Unity / Godot / Flutter / veb?).
3. ❓ Boshqaruv: surish (swipe), ekrandagi tugmalar yoki ikkalasi?
4. ❓ Levellar qo'lda tuziladimi yoki generator orqali?
5. ❓ `High Scores` va `About` bo'limlari kerakmi?
6. ❓ Ball hisoblash tizimi va yulduzlar qanday beriladi?

---

## 10. Keyingi qadamlar

1. ✅ Avtomatchi roli aniqlandi, mantiq `Logic.md` ga yozildi.
2. `Logic.md` dagi ochiq savollarni hal qilish (raund sharti, qurol balansi, boshqaruv).
3. `Insturtion.md` ga o'yinchi uchun yo'riqnoma va boshqaruv qoidalarini yozish.
4. Dvigatelni tanlab, menyuning birinchi prototipini yaratish.
