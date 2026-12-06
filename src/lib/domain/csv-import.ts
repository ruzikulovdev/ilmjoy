import { z } from "zod";
import { TASHKENT_DISTRICTS } from "@/config/brand";
import { haversineKm, slugify } from "@/lib/utils";
import type { Place, PlaceCategoryId } from "@/types/domain";

const CATEGORY_ENUM = z.enum([
  "library",
  "university",
  "bookstore",
  "education_center",
  "coworking",
  "study_cafe",
  "other",
]);

export const CsvPlaceRowSchema = z.object({
  name: z.string().trim().min(2, "Obyekt nomi kamida 2 ta belgi bo‘lishi kerak"),
  branch_name: z.string().trim().optional().default(""),
  category: CATEGORY_ENUM,
  district: z
    .string()
    .trim()
    .refine(
      (val) => (TASHKENT_DISTRICTS as readonly string[]).includes(val),
      "Tuman Toshkentning 12 ta rasmiy tumanidan biri bo‘lishi kerak"
    ),
  address: z.string().trim().min(5, "Manzil kamida 5 ta belgi bo‘lishi kerak"),
  latitude: z.coerce.number().min(41.1).max(41.45, "Toshkent koordinata oralig‘idan tashqarida"),
  longitude: z.coerce.number().min(69.0).max(69.5, "Toshkent koordinata oralig‘idan tashqarida"),
  phone: z.string().trim().optional().default(""),
  website: z.string().trim().optional().default(""),
  free_or_paid: z.enum(["free", "paid", "hybrid", "unknown"]).optional().default("unknown"),
  wifi: z.string().trim().optional().default(""),
  power_outlets: z.string().trim().optional().default(""),
  data_source_url: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
});

export type ParsedCsvPlaceRow = z.infer<typeof CsvPlaceRowSchema>;

export interface CsvImportInvalidRow {
  rowNumber: number;
  raw: Record<string, string>;
  errors: string[];
}

export interface CsvImportDuplicateCandidate {
  rowNumber: number;
  incomingName: string;
  incomingBranch: string;
  incomingAddress: string;
  matchedPlaceId: string;
  matchedPlaceName: string;
  reason: string;
  distanceMeters: number | null;
}

export interface CsvImportValidRow {
  rowNumber: number;
  data: ParsedCsvPlaceRow;
  suggestedSlug: string;
}

export interface CsvImportPreviewResult {
  totalRows: number;
  validRows: CsvImportValidRow[];
  invalidRows: CsvImportInvalidRow[];
  duplicates: CsvImportDuplicateCandidate[];
}

export const CSV_TEMPLATE_HEADER = [
  "name",
  "branch_name",
  "category",
  "district",
  "address",
  "latitude",
  "longitude",
  "phone",
  "website",
  "free_or_paid",
  "wifi",
  "power_outlets",
  "data_source_url",
  "description",
].join(",");

export const CSV_TEMPLATE_SAMPLE_ROW = [
  '"Namuna Kutubxona"',
  '"Markaziy filial"',
  "library",
  "Yunusobod",
  '"Amir Temur shoh ko‘chasi, 45"',
  "41.3265",
  "69.2845",
  '"+998712000000"',
  '"https://example.uz"',
  "free",
  "true",
  "true",
  '"https://example.uz/open-data"',
  '"Tinch mutolaa zali va Wi-Fi mavjud"',
].join(",");

export function getCsvTemplateContent(): string {
  return `${CSV_TEMPLATE_HEADER}\n${CSV_TEMPLATE_SAMPLE_ROW}\n`;
}

export function parseCsvMatrix(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"' && normalized[i + 1] === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell);
      currentCell = "";
    } else if (ch === "\n") {
      currentRow.push(currentCell);
      if (currentRow.some((cell) => cell.trim() !== "")) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }
  currentRow.push(currentCell);
  if (currentRow.some((cell) => cell.trim() !== "")) {
    rows.push(currentRow);
  }
  return rows;
}

function normalizeCompare(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function parseBoolCell(value: string | undefined): boolean | null {
  if (!value) return null;
  const v = value.trim().toLowerCase();
  if (["true", "1", "yes", "ha", "bor"].includes(v)) return true;
  if (["false", "0", "no", "yoq", "yo'q"].includes(v)) return false;
  return null;
}

export function previewPlacesImport(
  rawInput: string,
  format: "csv" | "json",
  existingPlaces: Place[]
): CsvImportPreviewResult {
  const rawObjects: Record<string, string>[] = [];

  if (format === "json") {
    const parsedJson = JSON.parse(rawInput);
    const arr = Array.isArray(parsedJson) ? parsedJson : [];
    for (const item of arr) {
      const record: Record<string, string> = {};
      if (item && typeof item === "object") {
        for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
          record[k] = v === null || v === undefined ? "" : String(v);
        }
      }
      rawObjects.push(record);
    }
  } else {
    const matrix = parseCsvMatrix(rawInput);
    if (matrix.length < 2) {
      return { totalRows: 0, validRows: [], invalidRows: [], duplicates: [] };
    }
    const headers = matrix[0].map((h) => h.trim());
    for (let r = 1; r < matrix.length; r += 1) {
      const record: Record<string, string> = {};
      headers.forEach((h, idx) => {
        record[h] = (matrix[r][idx] ?? "").trim();
      });
      rawObjects.push(record);
    }
  }

  const validRows: CsvImportValidRow[] = [];
  const invalidRows: CsvImportInvalidRow[] = [];
  const duplicates: CsvImportDuplicateCandidate[] = [];

  rawObjects.forEach((raw, idx) => {
    const rowNumber = idx + 1;
    const parsed = CsvPlaceRowSchema.safeParse(raw);
    if (!parsed.success) {
      invalidRows.push({
        rowNumber,
        raw,
        errors: parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      });
      return;
    }

    const row = parsed.data;
    const incomingNormName = normalizeCompare(row.name);
    const incomingNormAddr = normalizeCompare(row.address);

    let duplicateMatch: CsvImportDuplicateCandidate | null = null;
    for (const existing of existingPlaces) {
      const existingNormName = normalizeCompare(existing.name);
      const existingNormAddr = normalizeCompare(existing.address);
      const distKm =
        existing.latitude !== null && existing.longitude !== null
          ? haversineKm(row.latitude, row.longitude, existing.latitude, existing.longitude)
          : null;
      const distMeters = distKm !== null ? Math.round(distKm * 1000) : null;

      const sameNameAndBranch =
        existingNormName === incomingNormName &&
        normalizeCompare(existing.branchName ?? "") === normalizeCompare(row.branch_name);
      const closeCoordsSameName =
        distMeters !== null &&
        distMeters <= 120 &&
        (existingNormName.includes(incomingNormName) || incomingNormName.includes(existingNormName));
      const sameAddress = existingNormAddr === incomingNormAddr && incomingNormAddr.length > 8;

      if (sameNameAndBranch || closeCoordsSameName || sameAddress) {
        duplicateMatch = {
          rowNumber,
          incomingName: row.name,
          incomingBranch: row.branch_name,
          incomingAddress: row.address,
          matchedPlaceId: existing.id,
          matchedPlaceName: existing.name,
          reason: sameNameAndBranch
            ? "Bir xil nom va filial"
            : sameAddress
              ? "Bir xil manzil"
              : `Yaqin koordinata (${distMeters} m)`,
          distanceMeters: distMeters,
        };
        break;
      }
    }

    if (duplicateMatch) {
      duplicates.push(duplicateMatch);
    }

    validRows.push({
      rowNumber,
      data: row,
      suggestedSlug: slugify(`${row.name}-${row.branch_name || row.district}`),
    });
  });

  return {
    totalRows: rawObjects.length,
    validRows,
    invalidRows,
    duplicates,
  };
}

export function buildPlaceFromImportedRow(
  row: ParsedCsvPlaceRow,
  options: { isDemo: boolean; sourceLabel: string }
): Place {
  const now = new Date().toISOString();
  const id = `plc-imp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    name: row.name,
    slug: slugify(`${row.name}-${row.branch_name || row.district}-${id.slice(-4)}`),
    organizationId: null,
    branchName: row.branch_name || null,
    category: row.category as PlaceCategoryId,
    secondaryCategories: [],
    description:
      row.description || `${row.district} tumanidagi import qilingan o‘quv infratuzilma obyekti.`,
    country: "O‘zbekiston",
    city: "Toshkent",
    district: row.district,
    address: row.address,
    latitude: row.latitude,
    longitude: row.longitude,
    phone: row.phone || null,
    website: row.website || null,
    telegram: null,
    instagram: null,
    openingHours: [
      { day: "mon", open: "09:00", close: "18:00" },
      { day: "tue", open: "09:00", close: "18:00" },
      { day: "wed", open: "09:00", close: "18:00" },
      { day: "thu", open: "09:00", close: "18:00" },
      { day: "fri", open: "09:00", close: "18:00" },
      { day: "sat", open: "09:00", close: "17:00" },
      { day: "sun", open: "09:00", close: "17:00", closed: true },
    ],
    publicAccess: null,
    membershipRequirement: null,
    ageRestriction: null,
    freeOrPaid: row.free_or_paid,
    price: null,
    currency: "UZS",
    totalCapacity: null,
    bookableCapacity: null,
    availableSeats: null,
    capacityVerified: false,
    occupancyStatus: "unknown",
    occupancySource: "unknown",
    lastOccupancyUpdate: null,
    communityOccupancyStatus: null,
    communityOccupancyUpdatedAt: null,
    communityReportsCount: 0,
    wifiAvailability: parseBoolCell(row.wifi),
    powerOutlets: parseBoolCell(row.power_outlets),
    airConditioning: null,
    quietZone: null,
    laptopFriendly: null,
    groupRooms: null,
    parking: null,
    accessibility: null,
    foodAndDrinksPolicy: null,
    qrPassSupported: false,
    bookingSupported: false,
    partnerStatus: "none",
    verificationStatus: "listed",
    dataSourceUrl: row.data_source_url || options.sourceLabel,
    lastVerifiedDate: null,
    isDemo: options.isDemo,
    services: [],
    photos: [],
    accessRules: [],
    createdAt: now,
    updatedAt: now,
  };
}
