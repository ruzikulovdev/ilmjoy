# Known Limitations — ILMJOY MVP

1. **No Real Payment Gateway:** MVPda bronlar bepul yoki demo rejimida ishlaydi; Payme / Click / Uzum integratsiyasi P2 bosqichiga qoldirilgan.
2. **No Hardware / IoT Sensors:** Bandlik turniket, FaceID yoki sensorlarsiz Hamkor 1-bosish yangilanishi, QR Check-in/out va rate-limited jamoatchilik xabari orqali ishlaydi (`OccupancySensorAdapter` interfeysi kelajak uchun tayyorlangan).
3. **Local Demo Persistence:** Supabase credentials kiritilmaganda ma’lumotlar `.ilmjoy-demo/state.json` faylida saqlanadi (serverless muhitlarda doimiy saqlash uchun Supabase PostgreSQL talab etiladi).
4. **Bookstore Inventory:** MVPda to‘liq savat/yetkazib berish va ombor API sinxronizatsiyasi yo‘q; do‘konlar tanlangan kitoblarni qo‘lda kiritadi va so‘rovlar qabul qiladi.
5. **Initial Catalog:** Workspace da 90 ta haqiqiy obyekt fayli topilmagani sabab katalog 28 ta aniq belgilangan Demo maskan bilan boshlanadi; haqiqiy ma’lumotlar `/admin/import` orqali yuklanadi.
6. **Uzbekistan Data Localization:** Production deploydan oldin mahalliy shaxsiy ma’lumotlar saqlash talablariga muvofiqlik yuridik jihatdan tasdiqlanishi kerak.
