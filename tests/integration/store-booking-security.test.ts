import { createHmac } from "crypto";
import { beforeEach, describe, expect, it } from "vitest";
import { getDemoPresetActor } from "@/lib/auth/session";
import { signStudyPassToken } from "@/lib/domain/qr-token";
import { resetRateLimitsForTest } from "@/lib/domain/rate-limit";
import { verifyTelegramInitData } from "@/lib/domain/telegram";
import {
  adminCreateOrVerifyPlace,
  cancelUserBooking,
  checkOutPassOrBooking,
  commitAdminPlacesImport,
  createAtomicBookingWithPass,
  getInvestorDashboardSnapshot,
  markBookingNoShow,
  resetAllStoreForTests,
  reviewPartnerApplication,
  submitCommunityOccupancyReport,
  submitLeadWithConsent,
  submitPartnerApplication,
  submitWaitlistEntry,
  updatePartnerOccupancy,
  verifyAndCheckInPass,
} from "@/lib/store/platform-store";
import { getTashkentNowParts } from "@/lib/utils";

describe("Integration & Security Suites", () => {
  beforeEach(async () => {
    resetRateLimitsForTest();
    await resetAllStoreForTests();
  });

  it("runs complete User Booking -> Partner QR Check-in -> Check-out -> Investor Update flow", async () => {
    const user = getDemoPresetActor("user");
    const partner = getDemoPresetActor("partner_admin", "demo-org-01");
    const investor = getDemoPresetActor("investor");
    const today = getTashkentNowParts().dateStr;

    const { booking, pass } = await createAtomicBookingWithPass(user, {
      placeId: "demo-plc-01",
      spaceId: "space-demo-plc-01-desk",
      date: today,
      startTime: "14:00",
      endTime: "16:00",
    });
    expect(booking.status).toBe("confirmed");
    expect(pass.status).toBe("active");

    await updatePartnerOccupancy(partner, {
      placeId: "demo-plc-01",
      status: "moderate",
    });

    const checkedIn = await verifyAndCheckInPass(partner, { qrToken: pass.qrToken });
    expect(checkedIn.booking.status).toBe("checked_in");

    // Reused QR token (screenshot replay) MUST be blocked
    await expect(
      verifyAndCheckInPass(partner, { qrToken: pass.qrToken })
    ).rejects.toThrow("QR_ALREADY_USED_OR_ACTIVE");

    const checkedOut = await checkOutPassOrBooking(partner, booking.id);
    expect(checkedOut.booking.status).toBe("completed");

    const snap = await getInvestorDashboardSnapshot(investor);
    expect(snap.demo.totalBookings).toBe(1);
    expect(snap.demo.completedVisits).toBe(1);
  });

  it("prevents concurrent double-booking of the last available slot", async () => {
    const user1 = getDemoPresetActor("user");
    const user2 = { ...getDemoPresetActor("user"), userId: "demo-user-02", displayName: "User 2" };
    const today = getTashkentNowParts().dateStr;

    // space-demo-plc-02-quiet has capacity = 1
    const results = await Promise.allSettled([
      createAtomicBookingWithPass(user1, {
        placeId: "demo-plc-02",
        spaceId: "space-demo-plc-02-quiet",
        date: today,
        startTime: "15:00",
        endTime: "17:00",
      }),
      createAtomicBookingWithPass(user2, {
        placeId: "demo-plc-02",
        spaceId: "space-demo-plc-02-quiet",
        date: today,
        startTime: "15:00",
        endTime: "17:00",
      }),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
  });

  it("blocks cross-tenant QR check-in and expired QR tokens", async () => {
    const user = getDemoPresetActor("user");
    const wrongPartner = getDemoPresetActor("partner_admin", "demo-org-02");
    const today = getTashkentNowParts().dateStr;

    const { pass } = await createAtomicBookingWithPass(user, {
      placeId: "demo-plc-01",
      spaceId: "space-demo-plc-01-desk",
      date: today,
      startTime: "10:00",
      endTime: "12:00",
    });

    await expect(
      verifyAndCheckInPass(wrongPartner, { qrToken: pass.qrToken })
    ).rejects.toThrow("FORBIDDEN");

    const expiredToken = signStudyPassToken({
      passId: pass.id,
      bookingId: pass.bookingId,
      placeId: pass.placeId,
      orgId: pass.organizationId,
      nonce: pass.nonce,
      iat: 1000,
      exp: 1060,
      demo: true,
    });

    const rightPartner = getDemoPresetActor("partner_admin", "demo-org-01");
    await expect(
      verifyAndCheckInPass(rightPartner, { qrToken: expiredToken })
    ).rejects.toThrow("QR_INVALID:expired");
  });

  it("prevents duplicate waitlist entries and exposes real waitlist count to investor", async () => {
    const investor = getDemoPresetActor("investor");

    await submitWaitlistEntry({
      name: "Dilshod",
      contact: "+998 90 111 22 33",
      city: "Toshkent",
      interest: "Kutubxona",
      consentGranted: true,
    });

    await expect(
      submitWaitlistEntry({
        name: "Dilshod Duplicate",
        contact: "+998901112233",
        city: "Toshkent",
        interest: "Kovorking",
        consentGranted: true,
      })
    ).rejects.toThrow("DUPLICATE_WAITLIST");

    const snap = await getInvestorDashboardSnapshot(investor);
    expect(snap.actual.waitlistCount).toBe(1);
  });

  it("requires explicit consent and guardian consent for minors on lead submissions", async () => {
    const user = getDemoPresetActor("user");

    await expect(
      submitLeadWithConsent(user, {
        placeId: "demo-plc-03",
        courseId: "demo-crs-01",
        applicantName: "Ali",
        contactValue: "@ali",
        preferredTime: "18:00",
        leadType: "trial_lesson",
        consentGranted: false,
        isMinor: false,
        guardianConsentGranted: false,
      })
    ).rejects.toThrow("CONSENT_REQUIRED");

    await expect(
      submitLeadWithConsent(user, {
        placeId: "demo-plc-03",
        courseId: "demo-crs-01",
        applicantName: "Vali (16)",
        contactValue: "@vali",
        preferredTime: "18:00",
        leadType: "trial_lesson",
        consentGranted: true,
        isMinor: true,
        guardianConsentGranted: false,
      })
    ).rejects.toThrow("GUARDIAN_CONSENT_REQUIRED");
  });

  it("validates CSV import, reports invalid rows, detects duplicates, and respects rate limits", async () => {
    const demoAdmin = getDemoPresetActor("super_admin");
    const csv = [
      "name,branch_name,category,district,address,latitude,longitude,free_or_paid",
      '"Markaziy Mutolaa Zali (Demo)","",library,Shayxontohur,"Navoiy ko‘chasi, 18A (Demo manzil)",41.3189,69.2543,free',
      '"Xato Qator","",library,InvalidDistrict,"Addr",41.3,69.2,free',
      '"Yangi Import Kutubxona","Filial 2",library,Yunusobod,"Amir Temur 108",41.345,69.288,free',
    ].join("\n");

    const res = await commitAdminPlacesImport(demoAdmin, {
      rawInput: csv,
      format: "csv",
      filename: "test.csv",
      sourceLabel: "Test CSV",
      skipDuplicates: true,
      targetScope: "demo",
    });

    expect(res.preview.invalidRows).toHaveLength(1);
    expect(res.preview.duplicates).toHaveLength(1);
    expect(res.importedCount).toBe(1);

    // Rate limit test for community reporting
    const user = getDemoPresetActor("user");
    await submitCommunityOccupancyReport(user, { placeId: "demo-plc-01", status: "empty" });
    await expect(
      submitCommunityOccupancyReport(user, { placeId: "demo-plc-01", status: "full" })
    ).rejects.toThrow("RATE_LIMITED");
  });

  it("supports booking cancellation and validates Telegram initData HMAC properly", async () => {
    const user = getDemoPresetActor("user");
    const today = getTashkentNowParts().dateStr;
    const { booking } = await createAtomicBookingWithPass(user, {
      placeId: "demo-plc-01",
      spaceId: "space-demo-plc-01-desk",
      date: today,
      startTime: "11:00",
      endTime: "12:00",
    });
    const cancelled = await cancelUserBooking(user, booking.id);
    expect(cancelled.booking.status).toBe("cancelled");

    // Telegram HMAC check
    const botToken = "123456:TEST_BOT_TOKEN";
    const nowSec = Math.floor(Date.now() / 1000);
    const userJson = JSON.stringify({ id: 777, first_name: "Aziz" });
    const dataCheckString = `auth_date=${nowSec}\nuser=${userJson}`;
    const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
    const hash = createHmac("sha256", secret).update(dataCheckString).digest("hex");
    const initData = new URLSearchParams({
      auth_date: String(nowSec),
      user: userJson,
      hash,
    }).toString();

    expect(verifyTelegramInitData(initData, botToken).valid).toBe(true);
    expect(verifyTelegramInitData(`user=${encodeURIComponent(userJson)}`, botToken).valid).toBe(
      false
    );
  });

  it("supports partner no-show, LOI enforcement for active_partner, and CSV manual merge", async () => {
    const user = getDemoPresetActor("user");
    const partner = getDemoPresetActor("partner_admin", "demo-org-01");
    const demoAdmin = getDemoPresetActor("super_admin");
    const today = getTashkentNowParts().dateStr;

    const { booking } = await createAtomicBookingWithPass(user, {
      placeId: "demo-plc-01",
      spaceId: "space-demo-plc-01-desk",
      date: today,
      startTime: "16:00",
      endTime: "18:00",
    });
    const noShow = await markBookingNoShow(partner, booking.id);
    expect(noShow.booking.status).toBe("no_show");

    // Non-partner place demo-plc-07 has no organizationId -> cannot be made active_partner without LOI
    await expect(
      adminCreateOrVerifyPlace(demoAdmin, {
        action: "verify",
        placeId: "demo-plc-07",
        verificationStatus: "active_partner",
        partnerStatus: "active_partner",
        loiVerified: false,
      })
    ).rejects.toThrow("AGREEMENT_REQUIRED");

    const app = await submitPartnerApplication({
      organizationName: "Test Pilot Center",
      category: "coworking",
      branchesCount: 1,
      contactPerson: "Alisher",
      contactInfo: "+998901234567",
      partnershipType: "Pilot",
      notes: "",
    });
    await expect(
      reviewPartnerApplication(demoAdmin, {
        applicationId: app.id,
        status: "approved",
        loiSigned: false,
      })
    ).rejects.toThrow("AGREEMENT_REQUIRED");

    const approved = await reviewPartnerApplication(demoAdmin, {
      applicationId: app.id,
      status: "approved",
      loiSigned: true,
    });
    expect(approved.status).toBe("approved");

    // Manual merge updates existing duplicate instead of inserting new row
    const mergeCsv = [
      "name,branch_name,category,district,address,latitude,longitude,free_or_paid,description",
      '"Markaziy Mutolaa Zali (Demo)","Alisher Navoiy shoh ko‘chasi filiali",library,Shayxontohur,"Navoiy ko‘chasi, 18A (Demo manzil)",41.3189,69.2543,free,"Yangilangan merge tavsifi"',
    ].join("\n");
    const mergedRes = await commitAdminPlacesImport(demoAdmin, {
      rawInput: mergeCsv,
      format: "csv",
      filename: "merge.csv",
      sourceLabel: "Manual Merge",
      skipDuplicates: true,
      mergeRowNumbers: [1],
      targetScope: "demo",
    });
    expect(mergedRes.importedCount).toBe(0);
    expect(mergedRes.mergedCount).toBe(1);
  });
});
