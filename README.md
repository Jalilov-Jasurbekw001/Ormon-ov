# Qorovulbozor davlat o‘rmon-ovchilik xo‘jaligi

Foydalanuvchi taqdim etgan dizayn asosidagi responsive, o‘zbek va rus tillaridagi statik veb-sayt. HTML, CSS va ES modules; npm paketlariga bog‘liqlik yo‘q.

## Ishga tushirish

Node.js 20+:
```bash
npm run check
npm start
```
Brauzerda http://127.0.0.1:4173 ni oching. Statik hosting uchun repository ildizini deploy qiling; build talab qilinmaydi.

## Kontent va ishlab chiqarishga tayyorlash

- Tasdiqlangan boshlang‘ich faktlar: 3 006 gektar (saytda 3 000+ gektar ko‘rinishida), 20 nafar xodim, ko‘chatxona mavjud.
- Katalog, jamoa yo‘nalishlari, mavsumiy ishlar va galereya `content.js` faylida boshqariladi. Ular namunaviy, tasdiqlangan ro‘yxat emas.
- Foto materiallari sun’iy yaratilgan namunalar; haqiqiy xodimlar yoki hudud suratlari emas.
- Xarita qatlamlari shartli sxema, haqiqiy chegaralar emas. Ishonchli koordinata va poligonlar kiritilishi kerak.
- Murojaat shakli matn faylini qurilmaga yuklaydi; hech qanday serverga ma’lumot yubormaydi.
- Rasmiy aloqa ma’lumotlari, hisobotlar, xodimlarning ruxsatli suratlari va tasdiqlangan ko‘chatlar ro‘yxati qo‘shilishi lozim.
- Admin panel, Auth, server va Supabase integratsiyasi keyingi bosqich. Maxfiy kalitlar ochiq repositoryga joylashtirilmasin.

## Testlar
`npm run check` — JavaScript sintaksisi va katalog filtrlari unit-testlari.

## 2-versiya
- Global sayt qidiruvi, faol navigatsiya, kontrast va matn o‘lchami sozlamalari.
- Katalogda tur, maqsad va tasdiqlanish holati; so‘rov shaklini tayyorlash.
- Fotogalereyada klaviatura orqali oldingi/keyingi rasm, xarita ma’lumot paneli va taqqoslash slayderi.
- Rasmlar sun’iy yaratilgan. Geografik chegaralar va rasmiy hujjatlar tasdiqlanmagan. Sinov versiyasi qidiruv tizimlari indeksidan chiqarilgan.

## 3-versiya
- UZ/RU tarjimalari, til tanlovi URL va lokal xotirada saqlanadi.
- Mahalliylashtirilgan qidiruv, katalog, galereya va murojaat fayllari.
- Yangi tipografika, statistik kartalar va mobil uslublar.

## 4-versiya: CMS va admin panel
- Admin sahifasi: `/admin.html` (lokal serverda `/admin` ham ishlaydi).
- `cms-fields.js` saytdagi matn, rasm, havola va accessibility izohlarini bog‘laydi. `cms-model.js` katalog hamda xodimlar kabi dinamik ro‘yxatlarni boshqaradi.
- Frontend faqat Supabase publishable kalitdan foydalanadi; secret/service_role ishlatilmaydi. RLS orqali mehmonlar faqat published kontentni o‘qiydi; faqat ruxsat etilgan administratorlar draft/published qatorlarini o‘zgartiradi va media yuklaydi.
- Supabase loyihasida avval `supabase/schema.sql` va keyin `supabase/seed.sql` bajariladi.
- Authentication → Users bo‘limida administratorning tasdiqlangan email va parolli hisobini yarating. So‘ng SQL Editor orqali administrator huquqini bering (emailni kerak bo‘lsa almashtiring):
  ```sql
  insert into public.ormon_admins (user_id)
  select id from auth.users where lower(email) = lower('jasurbekjalilov111@gmail.com')
  on conflict do nothing;
  ```
- `cms-config.js` fayliga Project URL va publishable API key yoziladi. Bu ochiq client konfiguratsiyasi; hech qachon secret key yozmang.
- Rasm kutubxonasida faqat saytga e’lon qilishga ruxsat etilgan ommaviy rasmlarni yuklang: bucket ochiq o‘qish uchun mo‘ljallangan.
- Admin qoralamasida o‘zgartiring, so‘ng “Saytga chiqarish” tugmasi bilan nashr qiling. Bir vaqtning o‘zida boshqa administrator tahrirlagan bo‘lsa, revision tekshiruvi ustma-ust yozishdan himoya qiladi.
- Sayt bazaga ulana olmasa, o‘rnatilgan ikki tilli kontent ishlashda davom etadi. Murojaat shakli hozircha tayyor fayl yuklash rejimida qolgan.

### Ovchilik va nashrlar
Admin panelda Hayvonot dunyosi, Biotexnik tadbirlar, Yangiliklar va Bajarilgan ishlar bo‘limlari mavjud. Yangilik va tadbirlar sana bo‘yicha tartiblanadi; hayvonlar soni faqat hisob sanasi va manbasi bilan e’lon qilinadi. Bo‘sh hisob nol emas. Har tur bo‘yicha eng yangi hisob jami ko‘rsatkichda bir marta hisoblanadi. Haqiqiy hisobotlar admin tomonidan kiritiladi; namuna rasmlar haqiqiy joy yoki hayvonlar fotosurati emas.
Amaldagi CMS uchun `supabase/upgrade-wildlife-publications.sql` avvalgi yozuvlarni saqlab yangi bo‘limlarni qo‘shadi.

Davlat gerbi tasviri: [O‘zbekiston Respublikasi Milliy statistika qo‘mitasi](https://stat.uz/uz/state-emblem-uz), [asl PNG](https://stat.uz/img/ramzlar/gerb_p82678.png). Veb-sahifada kichik o‘lchamga moslashtirilgan.

### Motion and navigation
GSAP 3.13.0 and ScrollTrigger 3.13.0 (GreenSock standard license, preserved in distributed files) and Lenis 1.3.11 (MIT, see vendor/lenis-LICENSE.txt) are self-hosted from their npm distribution builds. The page uses one animation clock, native touch behavior, progressive fallback, reduced-motion support and nested scroll protection. No third-party CDN is required.
