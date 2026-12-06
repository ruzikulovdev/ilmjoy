# Data Sources & Catalog Integrity — ILMJOY MVP

## Workspace Audit
Loyiha boshlanishida workspace bo‘sh (`0` ta fayl) bo‘lib, founder tomonidan yig‘ilgan 90 ta obyekt fayli topilmadi. Shu sababli:
- Soxta 90 yoki 850 ta "tasdiqlangan" obyekt yaratilmadi.
- **28 ta aniq `DEMO` belgisiga ega** Toshkent namuna obyekti yaratildi (`src/lib/demo-seed.ts`), barcha 12 tuman va 7 kategoriyani qamrab oladi.
- Haqiqiy obyektlar kelganda Admin paneldagi **CSV / JSON Import Wizard** (`/admin/import`) orqali manba URL (`data_source_url`) va tekshirilgan sana (`last_verified_date`) bilan yuklanadi.

## Catalog Expansion Target (850 Venues — Future Goal)
| Kategoriya | Maqsad |
|---|---:|
| O‘quv markazlari | 500 |
| Mahalla kutubxonalari | 112 |
| Kitob do‘konlari | 70 |
| OTM kutubxonalari | 62 |
| Study Cafe va Book-cafe | 40 |
| Kovorkinglar | 30 |
| Jamoat va maxsus kutubxonalar | 21 |
| Boshqa o‘quv maskanlari | 15 |
| **Jami** | **850** |

*Ushbu jadval kelajakdagi qamrov maqsadi bo‘lib, tasdiqlangan hamkorlar soni sifatida ko‘rsatilmaydi.*

## Map Data Attribution
Interaktiv xarita OpenStreetMap ma’lumotlariga asoslangan OpenFreeMap vector tilelaridan foydalanadi va rasmiy `OpenFreeMap © OpenMapTiles • Data from OpenStreetMap` attributionini saqlaydi.
