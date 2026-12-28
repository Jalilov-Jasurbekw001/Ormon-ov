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
