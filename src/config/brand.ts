/**
 * ILMJOY Single Source of Truth Brand & Platform Configuration.
 *
 * NOTE: "ILMJOY" is a temporary startup brand name.
 * Changing the name, tagline, palette, logo concept, or operational defaults
 * in this file propagates consistently across the UI, metadata, SVG branding,
 * Study Pass cards, and documentation references.
 */

export type LogoConceptId = "book-pin" | "knowledge-arch" | "monogram-ij";

export const BRAND_CONFIG = {
  name: "ILMJOY",
  isTemporaryName: true,
  legalNotice:
    "Vaqtinchalik brend nomi. Platforma nomi, logotipi va rang palitrasi yagona konfiguratsiya orqali boshqariladi.",
  tagline: "Bilim olish uchun joy toping.",
  heroTitle: "Bugun qayerda bilim olamiz?",
  heroSubtitle:
    "Yaqin atrofdagi kutubxona, o‘quv markazi va ishlash maskanlarini toping.",
  description:
    "O‘zbekistondagi kutubxonalar, universitetlar, o‘quv markazlari, kovorkinglar, kitob do‘konlari va study kafelarni birlashtiruvchi raqamli ta’lim infratuzilmasi ekotizimi.",
  defaultCountry: "O‘zbekiston",
  defaultCity: "Toshkent",
  defaultCityCoordinates: {
    lat: 41.311081,
    lng: 69.240562,
  },
  currency: {
    code: "UZS",
    symbol: "so‘m",
    locale: "uz-UZ",
  },
  timezone: "Asia/Tashkent",
  activeLogoConcept: "book-pin" as LogoConceptId,
  colors: {
    light: {
      primary: "#164E3B",
      primaryForeground: "#FFFFFF",
      secondary: "#E8F3ED",
      secondaryForeground: "#164E3B",
      background: "#F8F9F6",
      card: "#FFFFFF",
      textMain: "#17211D",
      textSecondary: "#64706A",
      accent: "#D4A65A",
      border: "#E2E8E4",
      success: "#15803D",
      warning: "#D97706",
      error: "#DC2626",
      neutral: "#64706A",
    },
    dark: {
      primary: "#2C8C6B",
      primaryForeground: "#09120E",
      secondary: "#173329",
      secondaryForeground: "#D8EFE4",
      background: "#0B110F",
      card: "#121C18",
      textMain: "#ECF3EF",
      textSecondary: "#9AA8A1",
      accent: "#E0B46B",
      border: "#22332C",
      success: "#22C55E",
      warning: "#F59E0B",
      error: "#EF4444",
      neutral: "#8D9B94",
    },
  },
  occupancyFreshnessDefaults: {
    freshMinutes: 15,
    agingMinutes: 60,
  },
  tashkentTargetCatalogTotal: 850,
} as const;

export const TASHKENT_DISTRICTS = [
  "Bektemir",
  "Chilonzor",
  "Mirobod",
  "Mirzo Ulug‘bek",
  "Olmazor",
  "Sergeli",
  "Shayxontohur",
  "Uchtepa",
  "Yakkasaroy",
  "Yashnobod",
  "Yunusobod",
  "Yangihayot",
] as const;

export type TashkentDistrict = (typeof TASHKENT_DISTRICTS)[number];

export const TARGET_CATALOG_BREAKDOWN = [
  { key: "education_center", labelUz: "O‘quv markazlari", target: 500 },
  { key: "mahalla_library", labelUz: "Mahalla kutubxonalari", target: 112 },
  { key: "bookstore", labelUz: "Kitob do‘konlari", target: 70 },
  { key: "university_library", labelUz: "OTM kutubxonalari", target: 62 },
  { key: "study_cafe", labelUz: "Study Cafe va Book-cafe", target: 40 },
  { key: "coworking", labelUz: "Kovorkinglar", target: 30 },
  { key: "public_special_library", labelUz: "Jamoat va maxsus kutubxonalar", target: 21 },
  { key: "other", labelUz: "Boshqa o‘quv maskanlari", target: 15 },
] as const;
