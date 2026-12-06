export type UserRole =
  | "guest"
  | "user"
  | "partner_staff"
  | "partner_admin"
  | "super_admin"
  | "investor";

export type PlaceCategoryId =
  | "library"
  | "university"
  | "bookstore"
  | "education_center"
  | "coworking"
  | "study_cafe"
  | "other";

export type OccupancyStatus = "empty" | "moderate" | "full" | "unknown";
export type OccupancySource = "partner" | "community" | "checkin" | "unknown";
export type OccupancyFreshness = "fresh" | "aging" | "stale" | "unknown";

export type VerificationStatus =
  | "draft"
  | "listed"
  | "verified"
  | "active_partner"
  | "suspended"
  | "archived";

export type PartnerStatus = "none" | "pilot" | "active_partner";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "completed"
  | "cancelled"
  | "expired"
  | "no_show";

export type LeadStatus =
  | "new"
  | "contacted"
  | "trial_booked"
  | "attended"
  | "converted"
  | "rejected";

export type LocaleCode = "uz" | "ru" | "en";

export interface OpeningHoursSlot {
  day: "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
  open: string; // HH:mm
  close: string; // HH:mm
  closed?: boolean;
}

export interface PlaceAmenityFlags {
  wifiAvailability: boolean | null;
  powerOutlets: boolean | null;
  airConditioning: boolean | null;
  quietZone: boolean | null;
  laptopFriendly: boolean | null;
  groupRooms: boolean | null;
  parking: boolean | null;
  accessibility: boolean | null;
}

export interface PlaceServiceItem {
  id: string;
  placeId: string;
  name: string;
  category: string;
  description?: string | null;
  isFree: boolean;
  priceUzs?: number | null;
}

export interface PlacePhoto {
  id: string;
  placeId: string;
  url: string;
  caption: string;
  isPrimary: boolean;
}

export interface AccessRule {
  id: string;
  placeId: string;
  title: string;
  description: string;
  requiresPass: boolean;
  minAge?: number | null;
}

export interface Place {
  id: string;
  name: string;
  slug: string;
  organizationId: string | null;
  branchName: string | null;
  category: PlaceCategoryId;
  secondaryCategories: string[];
  description: string;
  country: string;
  city: string;
  district: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  website: string | null;
  telegram: string | null;
  instagram: string | null;
  openingHours: OpeningHoursSlot[];
  publicAccess: boolean | null;
  membershipRequirement: string | null;
  ageRestriction: string | null;
  freeOrPaid: "free" | "paid" | "hybrid" | "unknown";
  price: number | null;
  currency: string;
  totalCapacity: number | null;
  bookableCapacity: number | null;
  availableSeats: number | null;
  capacityVerified: boolean;
  occupancyStatus: OccupancyStatus;
  occupancySource: OccupancySource;
  lastOccupancyUpdate: string | null;
  communityOccupancyStatus: OccupancyStatus | null;
  communityOccupancyUpdatedAt: string | null;
  communityReportsCount: number;
  wifiAvailability: boolean | null;
  powerOutlets: boolean | null;
  airConditioning: boolean | null;
  quietZone: boolean | null;
  laptopFriendly: boolean | null;
  groupRooms: boolean | null;
  parking: boolean | null;
  accessibility: boolean | null;
  foodAndDrinksPolicy: string | null;
  qrPassSupported: boolean;
  bookingSupported: boolean;
  partnerStatus: PartnerStatus;
  verificationStatus: VerificationStatus;
  dataSourceUrl: string | null;
  lastVerifiedDate: string | null;
  isDemo: boolean;
  services: PlaceServiceItem[];
  photos: PlacePhoto[];
  accessRules: AccessRule[];
  createdAt: string;
  updatedAt: string;
}

export interface BookableSpace {
  id: string;
  placeId: string;
  name: string;
  spaceType: "desk" | "quiet_room" | "meeting_room" | "study_hall" | "campus_guest" | "trial_seat";
  capacity: number;
  isFree: boolean;
  pricePerHourUzs: number | null;
  maxDurationMinutes: number;
}

export interface Booking {
  id: string;
  placeId: string;
  placeName: string;
  placeSlug: string;
  organizationId: string | null;
  spaceId: string;
  spaceName: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD in Asia/Tashkent
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  timezone: "Asia/Tashkent";
  status: BookingStatus;
  passId: string | null;
  quotaId: string | null;
  isDemo: boolean;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudyPass {
  id: string;
  passCode: string;
  bookingId: string;
  placeId: string;
  placeName: string;
  organizationId: string | null;
  userId: string;
  userDisplayName: string;
  qrToken: string;
  nonce: string;
  status: "active" | "checked_in" | "used" | "expired" | "revoked";
  bookingStatus: BookingStatus;
  accessRulesSummary: string;
  issuedAt: string;
  expiresAt: string;
  checkedInAt: string | null;
  checkedOutAt: string | null;
  isDemo: boolean;
}

export interface CheckInRecord {
  id: string;
  passId: string;
  bookingId: string;
  placeId: string;
  organizationId: string | null;
  userId: string;
  staffUserId: string | null;
  checkedInAt: string;
  checkedOutAt: string | null;
  isDemo: boolean;
}

export interface OccupancyUpdateRecord {
  id: string;
  placeId: string;
  status: OccupancyStatus;
  source: OccupancySource;
  updatedByUserId: string | null;
  availableSeatsReported: number | null;
  note?: string | null;
  createdAt: string;
  isDemo: boolean;
}

export interface PartnerQuota {
  id: string;
  placeId: string;
  placeName: string;
  organizationId: string;
  title: string;
  programTag: "30_days_30_places" | "university_guest" | "partner_offer";
  availableDates: string[];
  dailyQuota: number;
  usedToday: number;
  timeWindow: string; // e.g. "09:00-18:00"
  maxDurationMinutes: number;
  perUserLimit: number;
  newUsersOnly: boolean;
  cancellationRule: string;
  specialRequirements: string | null;
  active: boolean;
  isDemo: boolean;
}

export interface PartnerOffer {
  id: string;
  placeId: string;
  placeName: string;
  organizationId: string;
  title: string;
  description: string;
  badgeText: string;
  validUntil: string;
  requiresStudyPass: boolean;
  active: boolean;
  isDemo: boolean;
}

export interface CourseItem {
  id: string;
  placeId: string;
  placeName: string;
  organizationId: string;
  title: string;
  direction: string; // IELTS, SAT, CEFR, IT, Matematika, etc.
  durationText: string;
  priceUzs: number | null;
  priceVerified: boolean;
  format: "offline" | "hybrid" | "online";
  branchName: string;
  hasTrialLesson: boolean;
  hasMockExam: boolean;
  nextMockExamDate?: string | null;
  isDemo: boolean;
}

export interface LeadRecord {
  id: string;
  placeId: string;
  placeName: string;
  organizationId: string;
  courseId: string | null;
  courseTitle: string | null;
  applicantName: string;
  contactValue: string;
  preferredTime: string;
  leadType: "course_inquiry" | "trial_lesson" | "mock_exam" | "university_guest_pass";
  consentGranted: boolean;
  isMinor: boolean;
  guardianConsentGranted: boolean;
  status: LeadStatus;
  createdAt: string;
  isDemo: boolean;
}

export interface BookstoreBookItem {
  id: string;
  placeId: string;
  placeName: string;
  title: string;
  author: string;
  language: string;
  category: string;
  isbn: string | null;
  priceUzs: number | null;
  availabilityStatus: "in_stock" | "limited" | "out_of_stock" | "check_in_store";
  updatedAt: string;
  isDemo: boolean;
}

export interface BookAvailabilityRequest {
  id: string;
  placeId: string;
  bookTitle: string;
  authorOrIsbn: string;
  requesterName: string;
  requesterContact: string;
  consentGranted: boolean;
  status: "pending" | "answered";
  createdAt: string;
  isDemo: boolean;
}

export interface ReviewItem {
  id: string;
  placeId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  quietnessRating: number; // 1-5
  comment: string;
  verifiedVisit: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface WaitlistEntry {
  id: string;
  name: string;
  contact: string;
  contactNormalized: string;
  city: string;
  interest: string;
  consentGranted: boolean;
  createdAt: string;
}

export interface PartnerApplication {
  id: string;
  organizationName: string;
  category: PlaceCategoryId;
  branchesCount: number;
  contactPerson: string;
  contactInfo: string;
  partnershipType: string;
  notes: string;
  loiSigned: boolean;
  status: "submitted" | "reviewing" | "approved" | "rejected";
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId: string;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  isDemo: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  body: string;
  kind: "booking" | "pass" | "occupancy" | "system";
  read: boolean;
  createdAt: string;
  isDemo: boolean;
}

export interface SystemSettings {
  freshnessMinutes: number;
  agingMinutes: number;
  allowCommunityReporting: boolean;
  communityRateLimitMinutes: number;
}

export interface ImportBatchRecord {
  id: string;
  filename: string;
  format: "csv" | "json";
  totalRows: number;
  importedCount: number;
  invalidCount: number;
  duplicateCount: number;
  sourceLabel: string;
  actorUserId: string;
  createdAt: string;
}

export interface BusinessModelScenario {
  id: "conservative" | "base" | "optimistic";
  label: string;
  activeUsers: number;
  payingPartners: number;
  averageSubscriptionPriceUzs: number;
  paidBookings: number;
  averageBookingValueUzs: number;
  commissionRatePercent: number;
  convertedLeads: number;
  revenuePerConvertedLeadUzs: number;
  qualifiedLeads: number;
  revenuePerQualifiedLeadUzs: number;
  leadBillingMode: "per_converted_lead" | "per_qualified_lead";
  newCustomersInPeriod: number;
  marketingCostUzs: number;
  infrastructureCostUzs: number;
  operatingCostUzs: number;
  monthlyChurnPercent: number;
  startingCashBalanceUzs: number;
}

export interface SessionActor {
  userId: string;
  displayName: string;
  role: UserRole;
  organizationId: string | null;
  isDemoSession: boolean;
  authMode: "demo" | "supabase" | "telegram";
}
