import type { LocaleCode, OccupancyStatus, PlaceCategoryId } from "@/types/domain";

export interface TranslationDictionary {
  localeName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  searchPlaceholder: string;
  nav: {
    home: string;
    map: string;
    search: string;
    pass: string;
    profile: string;
    explore: string;
    offers: string;
    partner: string;
    admin: string;
    investor: string;
    demo: string;
    waitlist: string;
  };
  quickFilters: {
    openNow: string;
    hasSeats: string;
    free: string;
    nearMe: string;
    wifi: string;
    studyPass: string;
  };
  categories: Record<PlaceCategoryId, string>;
  occupancy: Record<OccupancyStatus, string>;
  freshness: {
    fresh: string;
    aging: string;
    stale: string;
    unknown: string;
  };
  sections: {
    nearby: string;
    availableToday: string;
    freePlaces: string;
    partnerOffers: string;
  };
  actions: {
    bookSeat: string;
    getPass: string;
    bookTrial: string;
    contactBookstore: string;
    getDirections: string;
    addToFavorites: string;
    removeFavorite: string;
    resetDemo: string;
    joinWaitlist: string;
    becomePartner: string;
  };
  demoBanner: string;
}

export const DICTIONARIES: Record<LocaleCode, TranslationDictionary> = {
  uz: {
    localeName: "O‘zbek (Lotin)",
    tagline: "Bilim olish uchun joy toping.",
    heroTitle: "Bugun qayerda bilim olamiz?",
    heroSubtitle: "Yaqin atrofdagi kutubxona, o‘quv markazi va ishlash maskanlarini toping.",
    searchPlaceholder: "Kitob, kutubxona yoki o‘quv joyini qidiring...",
    nav: {
      home: "Asosiy",
      map: "Xarita",
      search: "Qidiruv",
      pass: "Pass",
      profile: "Profil",
      explore: "Katalog",
      offers: "30 kun",
      partner: "Hamkor",
      admin: "Admin",
      investor: "Investor",
      demo: "Demo",
      waitlist: "Waitlist",
    },
    quickFilters: {
      openNow: "Hozir ochiq",
      hasSeats: "Bo‘sh joy bor",
      free: "Bepul",
      nearMe: "Menga yaqin",
      wifi: "Wi-Fi",
      studyPass: "Study Pass",
    },
    categories: {
      library: "Kutubxonalar",
      education_center: "O‘quv markazlari",
      university: "Universitetlar",
      bookstore: "Kitob do‘konlari",
      coworking: "Kovorkinglar",
      study_cafe: "Study Cafe",
      other: "Boshqa maskanlar",
    },
    occupancy: {
      empty: "Bo‘sh",
      moderate: "O‘rtacha",
      full: "To‘la",
      unknown: "Noma’lum",
    },
    freshness: {
      fresh: "Yangi (15 daq ichida)",
      aging: "Eskirayotgan (15–60 daq)",
      stale: "Qayta tasdiqlash kerak",
      unknown: "Tasdiqlanmagan",
    },
    sections: {
      nearby: "Yaqin atrofdagi maskanlar",
      availableToday: "Bugun foydalanish mumkin bo‘lgan joylar",
      freePlaces: "Bepul o‘quv maskanlari",
      partnerOffers: "Hamkorlardan maxsus takliflar",
    },
    actions: {
      bookSeat: "Joy band qilish",
      getPass: "Study Pass olish",
      bookTrial: "Sinov darsiga yozilish",
      contactBookstore: "Kitob do‘koniga bog‘lanish",
      getDirections: "Yo‘nalish olish",
      addToFavorites: "Sevimlilarga qo‘shish",
      removeFavorite: "Sevimlilardan olish",
      resetDemo: "Demo holatini tiklash",
      joinWaitlist: "Ilk foydalanuvchilardan bo‘ling",
      becomePartner: "Hamkor bo‘lish",
    },
    demoBanner:
      "DEMO REJIM: Namuna ma’lumotlar izolyatsiyalangan muhitda ishlaydi. Real bazaga ta’sir qilmaydi.",
  },
  ru: {
    localeName: "Русский",
    tagline: "Найдите место для знаний и учёбы.",
    heroTitle: "Где учимся сегодня?",
    heroSubtitle: "Находите библиотеки, учебные центры и пространства для работы рядом с вами.",
    searchPlaceholder: "Поиск книги, библиотеки или места для учёбы...",
    nav: {
      home: "Главная",
      map: "Карта",
      search: "Поиск",
      pass: "Пропуск",
      profile: "Профиль",
      explore: "Каталог",
      offers: "30 дней",
      partner: "Партнёр",
      admin: "Админ",
      investor: "Инвестор",
      demo: "Демо",
      waitlist: "Лист ожидания",
    },
    quickFilters: {
      openNow: "Открыто сейчас",
      hasSeats: "Есть места",
      free: "Бесплатно",
      nearMe: "Рядом",
      wifi: "Wi-Fi",
      studyPass: "Study Pass",
    },
    categories: {
      library: "Библиотеки",
      education_center: "Учебные центры",
      university: "Университеты",
      bookstore: "Книжные магазины",
      coworking: "Коворкинги",
      study_cafe: "Study Cafe",
      other: "Другие места",
    },
    occupancy: {
      empty: "Свободно",
      moderate: "Средне",
      full: "Заполнено",
      unknown: "Неизвестно",
    },
    freshness: {
      fresh: "Свежие (до 15 мин)",
      aging: "Устаревает (15–60 мин)",
      stale: "Требует подтверждения",
      unknown: "Не подтверждено",
    },
    sections: {
      nearby: "Места рядом с вами",
      availableToday: "Доступно сегодня",
      freePlaces: "Бесплатные места для учёбы",
      partnerOffers: "Предложения от партнёров",
    },
    actions: {
      bookSeat: "Забронировать место",
      getPass: "Получить Study Pass",
      bookTrial: "Записаться на пробный урок",
      contactBookstore: "Связаться с магазином",
      getDirections: "Построить маршрут",
      addToFavorites: "В избранное",
      removeFavorite: "Убрать из избранного",
      resetDemo: "Сбросить демо",
      joinWaitlist: "Стать первым пользователем",
      becomePartner: "Стать партнёром",
    },
    demoBanner:
      "ДЕМО-РЕЖИМ: Тестовые данные изолированы и не затрагивают реальную базу данных.",
  },
  en: {
    localeName: "English",
    tagline: "Find your space to learn.",
    heroTitle: "Where shall we learn today?",
    heroSubtitle: "Discover nearby libraries, study centers, bookstores, and quiet workspaces.",
    searchPlaceholder: "Search books, libraries, or study spaces...",
    nav: {
      home: "Home",
      map: "Map",
      search: "Search",
      pass: "Pass",
      profile: "Profile",
      explore: "Explore",
      offers: "30 Days",
      partner: "Partner",
      admin: "Admin",
      investor: "Investor",
      demo: "Demo",
      waitlist: "Waitlist",
    },
    quickFilters: {
      openNow: "Open now",
      hasSeats: "Seats available",
      free: "Free",
      nearMe: "Near me",
      wifi: "Wi-Fi",
      studyPass: "Study Pass",
    },
    categories: {
      library: "Libraries",
      education_center: "Education Centers",
      university: "Universities",
      bookstore: "Bookstores",
      coworking: "Coworking",
      study_cafe: "Study Cafes",
      other: "Other Spaces",
    },
    occupancy: {
      empty: "Available",
      moderate: "Moderate",
      full: "Full",
      unknown: "Unknown",
    },
    freshness: {
      fresh: "Fresh (<15 min)",
      aging: "Aging (15–60 min)",
      stale: "Needs re-verification",
      unknown: "Unverified",
    },
    sections: {
      nearby: "Places near you",
      availableToday: "Available today",
      freePlaces: "Free study venues",
      partnerOffers: "Partner offers",
    },
    actions: {
      bookSeat: "Book a seat",
      getPass: "Get Study Pass",
      bookTrial: "Book trial lesson",
      contactBookstore: "Contact bookstore",
      getDirections: "Get directions",
      addToFavorites: "Save to favorites",
      removeFavorite: "Remove favorite",
      resetDemo: "Reset demo state",
      joinWaitlist: "Join early access",
      becomePartner: "Become a partner",
    },
    demoBanner:
      "DEMO MODE: Sample data runs in an isolated environment and never affects production records.",
  },
};

export function getDictionary(locale?: string | null): TranslationDictionary {
  if (locale === "ru" || locale === "en" || locale === "uz") {
    return DICTIONARIES[locale];
  }
  return DICTIONARIES.uz;
}
