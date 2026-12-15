# Universitet dars jadvalini boshqarish tizimi

React + FastAPI + PostgreSQL asosidagi boshlang‘ich ishlaydigan MVP.

## Ishga tushirish (Docker)
1. Kompyuterga Docker Desktop va Docker Compose o‘rnating.
2. Ushbu papkada terminal oching.
3. `docker compose up --build` buyrug‘ini bajaring.
4. Brauzerda `http://localhost:5173` manzilini oching.
5. Dastlabki kirish: **admin** / **Admin123!**

API hujjatlari: `http://localhost:8000/docs`

## Muhim xavfsizlik eslatmasi
Birinchi kirish parolini darhol almashtirish kerak. Ishlab chiqarish serveriga joylashdan oldin `SECRET_KEY`, PostgreSQL paroli, CORS ruxsat etilgan manzillari va HTTPS sozlamalarini xavfsiz qiymatlarga almashtiring. Hozirgi MVP login yaratish va resurslarni boshqarishni ta’minlaydi; foydalanuvchi yaratish/parol almashtirish interfeysi keyingi bosqichda qo‘shiladi.

## Jadval tuzish
- Qo‘lda: Dars jadvali → Dars qo‘shish. Formada hozircha bog‘langan yozuvlarning ID raqamlari kiritiladi; ularni ro‘yxatlardan tanlash keyingi UI yaxshilanishida qo‘shiladi.
- Avtomatik: Avtomatik tuzish tugmasi mavjud guruhlar, fanlar, o‘qituvchilar va auditoriyalardan foydalanib bo‘sh slotlarga dars joylaydi.
- Tekshiruv: guruh, o‘qituvchi va auditoriya bir vaqtda band bo‘lsa yoki xona sig‘imi yetmasa, yozuv rad etiladi.

## Asosiy cheklovlar (MVP)
Avtomatik rejalashtirish hozircha sodda greedy algoritm. U o‘qituvchining mavjudligi, fan-guruh biriktirishlari, auditoriya turi, juftliklar oralig‘i, kredit/soat taqsimoti va optimal yechimni hisobga oluvchi to‘liq universitet timetabling solver emas. Bularni keyingi bosqichda qat’iy cheklovlar va optimallashtirish algoritmi bilan kengaytirish lozim.
