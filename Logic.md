# Snake: o'yin mantiqi (Logic)

> Holat: **1-qoralama**. Arxitektura va menyu: `Architector.md`.
> Belgilar: ✅ siz aytgan qoida · 🟡 men to'ldirgan taxmin, tasdiqlash kerak · ❓ ochiq savol

---

## 1. Rollar

| Rol | Kim boshqaradi | Tavsif |
|---|---|---|
| **Avtomatchi** | **O'yinchi** | Qahramon. Ilonga qarshi kurashadi va tirik qolishga harakat qiladi ✅ |
| **Ilon** | **Kompyuter (AI)** | Dushman. Mevalarni yeydi, avtomatchini ham yeb yubora oladi ✅ |

> Eslatma: avvalgi `Architector.md` qoralamasida o'yinchi ilonni boshqaradi deb yozilgan edi. Endi aksincha: o'yinchi avtomatchi. Hujjat shunga moslab yangilandi.

---

## 2. Maqsadlar

**Ilonning maqsadi** ✅
- Maydondagi **barcha mevalarni qoldirmasdan** yeb chiqish.
- Yo'liga avtomatchi chiqib qolsa, uni ham yeb yuborish.

**Avtomatchining maqsadi** ✅
- Ilonga **o'zini yedirmaslik**.
- Ilonga **mevalarni yedirmaslik**.
- Ilonning **boshiga** tegib, uni kichraytirish.
- O'yinni iloji boricha uzoq davom ettirish (o'yin **soatlab** cho'zilishi mumkin).

---

## 3. Yutqazish va davom etish

| Holat | Natija |
|---|---|
| Ilon avtomatchini yedi (ilon boshi avtomatchi turgan katakka kirdi) | Avtomatchi **nobud bo'ladi, o'yinchi yutqazadi** ✅ |
| Avtomatchi tirik, ilon hali yengilmagan | O'yin davom etadi ✅ |
| Barcha mevalar yeyilsa | Mevalar **qayta paydo bo'ladi**, o'yin davom etadi ✅ |

O'yin cheklangan vaqt bilan tugamaydi: o'yinchi tirik turguncha davom etadi ✅.

---

## 4. Ilonning qoidalari

### 4.1. Harakat
- Ilon katakdan katakka yuradi, tezligi tanlangan qiyinlik darajasiga bog'liq (`Architector.md`, 5-bo'lim).
- Ilonni **AI boshqaradi**: eng yaqin mevaga yo'l qidiradi, to'siqlarni aylanib o'tadi 🟡.

### 4.2. O'sish
- Ilon har bir meva yeganda **1 katakka** uzayadi ✅.
- Ilon qancha ko'p yesa, shuncha kattalashadi va oxir-oqibat **xaritaga sig'may qoladi**. Bu avtomatchi uchun asosiy qiyinchilik ✅.
- Mevalar yeyilgach **qayta paydo bo'lib turadi** ✅. Taxminiy qoida 🟡: har ~5 soniyada tasodifiy bo'sh katakka bitta yangi meva chiqadi, maydonda bir vaqtda ko'pi bilan ~5 ta meva turadi.

### 4.3. O'z tanasi
- Ilon **o'z tanasiga tegib bilmaydi**, ya'ni o'zi bilan to'qnashmaydi va bundan o'lmaydi ✅.
- AI o'z tanasi tomon yurmaydi 🟡.

### 4.4. Kichrayish
- Ilon faqat **boshiga** zarba tegsa kichrayadi, har zarbada **1 katakka** ✅.
- Tanasiga tekkan o'q yoki zarba ilonni kichraytirmaydi 🟡.

### 4.5. AI xulqi (qiyinlik darajasi bo'yicha) 🟡

| Daraja | Xulq |
|---|---|
| Easy | Faqat mevalarga intiladi. Avtomatchini faqat yo'lida tasodifan uchrasa yeydi |
| Medium | Avtomatchi yaqin (taxminan 5 katak) bo'lsa, unga burilishi mumkin |
| Hard | Mevani ham, avtomatchini ham faol ta'qib qiladi |

---

## 5. Avtomatchining qoidalari

### 5.1. Harakat
- O'yinchi avtomatchini maydonda erkin yurgizadi 🟡 (katakma-katak, tosh va ilon tanasi orqali o'tib bo'lmaydi).
- Ilonning **tanasi** o'tib bo'lmaydigan devor vazifasini bajaradi, lekin avtomatchini yemaydi 🟡. Faqat ilonning **boshi** yeydi.

### 5.2. Hujum
Avtomatchining vazifasi: **ilonning boshiga** tegish. Faqat shunda ilon 1 katakka kichrayadi ✅.

---

## 6. Qurollar

### 6.1. Qurol bosqichlari ✅

```
Raund boshi          5 ta zarba           5 ta zarba
  PICHOQ   ───────▶   PISTOLET   ───────▶   AVTOMAT
```

| Qurol | Qanday ishlaydi | Ilonga qanday tegiziladi |
|---|---|---|
| **Pichoq** | Yaqin jang. Har zarba uchun avtomatchi **ilon boshining yoniga borishi** kerak ✅ | Boshga yonma-yon turib zarba 🟡 |
| **Pistolet** | Masofadan o'q otadi 🟡 | O'q to'g'ri chiziq bo'ylab uchadi, boshga tegsa zarba hisoblanadi 🟡 |
| **Avtomat** | Tez-tez o'q otadi 🟡 | Xuddi pistoletdek, lekin otish tezligi yuqori 🟡 |

- **Har raund boshida** avtomatchi **pichoq** bilan paydo bo'ladi ✅.
- Pichoq bilan zarba berish xavfli: ilon boshiga yaqin borish kerak, ilon esa uni yeb yuborishi mumkin. Shuning uchun pichoq bilan **yon tomondan** yaqinlashgan ma'qul, ilonning to'g'ridan-to'g'ri oldida turish emas 🟡.

### 6.2. Qurolni yangilash (drop) ✅

1. Avtomatchi ilonning **boshiga 5 marta** zarba/o'q tegizadi.
2. Maydonga **drop** (qurol qutisi) tushadi:
   - hozir **pichoqda** bo'lsa, tushadigan drop: **pistolet**;
   - hozir **pistoletda** bo'lsa, tushadigan drop: **avtomat**.
3. Drop maydonda **10 soniya** turadi (chegara vaqti). Ekranda taymer ko'rinadi 🟡.
4. Avtomatchi 10 soniya ichida dropga yetib borib olsa, yangi qurolga o'tadi.
5. Agar **ilon dropni yeb yuborsa**, drop yo'qoladi va avtomatchi **qurolni yo'qotadi** (yangilanish bo'lmaydi) ✅.
6. 10 soniya o'tib ketsa ham drop yo'qoladi 🟡.

**Tasdiqlash kerak bo'lgan tafsilotlar:**
- 🟡 5 zarba hisoblagichi drop tushgandan keyin **nolga qaytadi**.
- 🟡 Drop yo'qolsa (ilon yedi yoki vaqt tugadi), hisoblagich nolga qaytadi va yangi drop uchun yana 5 zarba kerak.
- 🟡 **Avtomat** oxirgi qurol: undan keyin drop tushmaydi.
- 🟡 Pichoq zarbasi ham o'q zarbasi kabi boshga tegsa ilonni 1 katak kichraytiradi va hisoblagichga qo'shiladi.
- 🟡 Drop ilonga yaqin bo'lmagan tasodifiy bo'sh katakka tushadi.

---

## 7. To'qnashuvlar jadvali

| Kim | Kimga tegdi | Natija |
|---|---|---|
| Ilon boshi | Avtomatchi | Avtomatchi nobud bo'ladi, **yutqazish** ✅ |
| Ilon boshi | Meva | Meva yeyiladi, ilon **+1 katak** ✅ |
| Ilon boshi | Drop | Drop yo'qoladi, avtomatchi qurolni yo'qotadi ✅ |
| Ilon boshi | O'z tanasi | To'qnashuv **bo'lmaydi** ✅ |
| Ilon boshi | Tosh | Ilon o'tolmaydi, AI aylanib o'tadi 🟡 |
| Ilon tanasi | Avtomatchi | O'tib bo'lmaydigan to'siq, o'ldirmaydi 🟡 |
| O'q | Ilon boshi | Ilon **−1 katak**, zarba hisoblagichi +1 ✅ |
| O'q | Ilon tanasi | Ta'sir yo'q, o'q to'xtaydi 🟡 |
| O'q | Tosh | O'q to'xtaydi 🟡 |
| Pichoq zarbasi | Ilon boshi | Ilon **−1 katak**, hisoblagich +1 ✅ |
| Avtomatchi | Drop | Drop olinadi, qurol almashadi ✅ |

---

## 8. Raundlar va qiyinlashish

- O'yin **raundlarga** bo'lingan ✅.
- **Raund tugashi** ✅: ilon boshiga zarbalar bilan eng kichik uzunlikka (3 katak 🟡) tushirilsa va yana bir zarba tegsa, **ilon yengiladi**, raund tugaydi va keyingi raund boshlanadi.
- Har yangi raundda xaritada **toshlar ko'payadi** ✅ (formula: `Architector.md`, 6.3-bo'lim).
- Toshlar ko'payganidan keyin avtomatchining **qochib yashirinadigan zonalari kamayadi**, ilon tanasi kattalashgan sari yanada kamayadi ✅.
- Oxirgi raundlarda qochishga joy deyarli qolmaydi, shunda avtomatchi **ilonga yem bo'lishi mumkin** ✅. Bu atayin qilingan qiyinlashuv.
- Har raund boshida avtomatchi yana **pichoq** bilan boshlaydi ✅.

---

## 9. Bir raundning oqimi

```
 Raund boshlandi
   │  • toshlar joylashadi (raund raqamiga qarab)
   │  • ilon, mevalar paydo bo'ladi
   │  • avtomatchi PICHOQ bilan paydo bo'ladi
   ▼
 ┌──────────────── O'yin sikli ────────────────┐
 │  Ilon (AI) mevaga yuradi, o'sadi             │
 │  Avtomatchi qochadi / ilon boshiga hujum qiladi │
 │     boshga zarba → ilon −1 katak, hisoblagich +1 │
 │     hisoblagich = 5 → DROP tushadi (10 s)    │
 │         • avtomatchi oldi → qurol yangilandi │
 │         • ilon yedi / vaqt tugadi → yo'qoldi │
 └──────────────┬──────────────────────────────┘
                │
     ┌──────────┴───────────┐
     ▼                      ▼
 Ilon avtomatchini yedi   Ilon yengildi (min. uzunlikda zarba)
     │                      │
     ▼                      ▼
  YUTQAZISH             Keyingi raund (toshlar ko'proq)
```

---

## 10. Ochiq savollar

1. ✅ **Raund tugashi** hal qilindi: ilon eng kichik uzunlikka tushirilib, yana zarba tegsa, raund tugaydi (8-bo'lim). Ochiq qolgan tafsilotlar: ❓ minimal uzunlik qancha (taxminan 3 katak) va ❓ keyingi raundda ilon boshlang'ich uzunlikdan boshlaydimi yoki o'sgan holda qoladimi?
2. ✅ **Mevalar** yeyilgach qayta paydo bo'ladi (4.2-bo'lim). Ochiq qolgan tafsilot: ❓ qayta paydo bo'lish tezligi va maydondagi mevalar chegarasi (qiyinlik darajasiga qarab o'zgarishi mumkin).
3. ✅ **Level = boshlang'ich raund** (`Insturtion.md`, 11-bo'lim). Raund yutilsa keyingi level ochiladi.
4. ✅ **Avtomatchi** katakma-katak yuradi. Boshqaruv: klaviatura yoki ekrandagi tugmalar (`Insturtion.md`, 9-bo'lim).
5. ✅ **Ilon dropni yeganda** o'smaydi, faqat drop yo'qoladi.
6. ❓ **Ball tizimi** va yulduzlar: nima uchun beriladi (omon qolgan vaqt, zarbalar soni, raund)?
7. ❓ **Qurol balansi:** o'q tezligi, otish oralig'i, pichoq zarbasi orasidagi pauza.
