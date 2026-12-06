import { expect, test } from "@playwright/test";
import fs from "fs";
import path from "path";

const SCREENSHOT_DIR =
  process.env.SCREENSHOT_DIR || path.join(process.cwd(), "test-results", "screenshots");

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test.describe("ILMJOY MVP E2E & Responsive Verification", () => {
  test("verifies responsive viewports (360, 390, 768, 1024, 1440) without overflow or console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    const widths = [360, 390, 768, 1024, 1440];
    for (const w of widths) {
      await page.setViewportSize({ width: w, height: 844 });
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: /Bugun qayerda bilim olamiz/i })).toBeVisible();

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth + 2;
      });
      expect(hasOverflow, `Horizontal overflow detected at ${w}px`).toBe(false);

      if (w === 390) {
        await expect(page.getByLabel("Mobil navigatsiya")).toBeVisible();
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "mobile-home.png"),
          fullPage: false,
        });
      }
    }

    // Dark mode check
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByLabel("Mavzuni almashtirish").click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "dark-mode-home.png"),
      fullPage: false,
    });
    await page.getByLabel("Mavzuni almashtirish").click();

    expect(errors.filter((e) => !e.includes("openfreemap"))).toEqual([]);
  });

  test("executes complete User Booking -> Study Pass -> Partner Check-in -> Investor update -> Cancel flow", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.setViewportSize({ width: 1440, height: 900 });

    // Reset demo first
    await page.goto("/demo", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Demo holatini tiklash/i }).first().click();

    // 1. Map page & screenshot + Map/List toggle check
    await page.goto("/map", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Toshkent interaktiv xaritasi/i)).toBeVisible();
    await expect(page.locator(".maplibregl-canvas")).toBeVisible({ timeout: 10_000 });
    await page.getByRole("button", { name: "Ro‘yxat", exact: true }).click();
    await expect(page.getByText(/Ro‘yxat \(/i)).toBeVisible();
    await page.getByRole("button", { name: "Yonma-yon", exact: true }).click();
    await page.waitForTimeout(2500);
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "interactive-map.png"),
      fullPage: false,
    });

    // 2. Place Detail & Booking
    await page.goto("/places/markaziy-mutolaa-zali-demo", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: /Markaziy Mutolaa Zali/i })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "place-detail.png"),
      fullPage: false,
    });

    await page.getByRole("button", { name: /Bronni tasdiqlash va QR Pass olish/i }).click();
    await expect(page.getByText("ILMJOY STUDY PASS", { exact: true }).first()).toBeVisible({
      timeout: 10_000,
    });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "booking-pass.png"),
      fullPage: false,
    });

    // 3. Mobile Study Pass screenshot
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/passes", { waitUntil: "domcontentloaded" });
    await expect(page.getByText("ILMJOY STUDY PASS", { exact: true }).first()).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "study-pass.png"),
      fullPage: false,
    });

    // 4. Switch to Partner Admin, update occupancy, QR check-in
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.selectOption("#demo-role-select", "partner_admin");
    await page.waitForTimeout(500);
    await page.goto("/partner", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /Hamkor Boshqaruv Paneli/i })).toBeVisible();

    await page.getByRole("button", { name: "O‘RTACHA" }).click();
    await page.getByRole("button", { name: /QR Check-in tasdiqlash/i }).click();
    await expect(page.getByText(/Tasdiqlandi!/i).first()).toBeVisible({ timeout: 10_000 });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "partner-dashboard.png"),
      fullPage: false,
    });

    // 5. Switch to Investor & verify live Demo counts + Unit Economics
    await page.selectOption("#demo-role-select", "investor");
    await page.waitForTimeout(500);
    await page.goto("/investor", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { name: /ILMJOY Investor Dashboard/i })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "investor-dashboard.png"),
      fullPage: false,
    });

    await page.goto("/investor/unit-economics", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Interactive Unit Economics Calculator/i)).toBeVisible();

    // 6. Unauthorized check: switch to guest, verify /admin blocks access
    await page.selectOption("#demo-role-select", "guest");
    await page.waitForTimeout(500);
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page.getByText(/Super Admin ruxsati talab qilinadi/i)).toBeVisible();

    // 7. Booking cancellation as user
    await page.selectOption("#demo-role-select", "user");
    await page.waitForTimeout(500);
    await page.goto("/places/chashma-study-coworking-demo", { waitUntil: "load" });
    await page.getByRole("button", { name: /Bronni tasdiqlash va QR Pass olish/i }).click();
    await expect(page.getByText("ILMJOY STUDY PASS", { exact: true }).first()).toBeVisible({
      timeout: 10_000,
    });
    await page.goto("/bookings", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: /Bekor qilish/i }).first().click();
    await expect(page.getByText("cancelled").first()).toBeVisible({ timeout: 10_000 });

    // 8. Additional MVP module routes & localization check
    for (const route of [
      "/explore",
      "/offers",
      "/bookstores",
      "/education-centers",
      "/universities",
      "/study-pass",
      "/waitlist",
      "/partners/join",
      "/profile",
    ]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Overflow on ${route}`).toBe(false);
    }

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.getByLabel("Tilni tanlash").selectOption("en");
    await expect(page.getByRole("heading", { name: /Where shall we learn today/i })).toBeVisible();
    await page.getByLabel("Tilni tanlash").selectOption("uz");
    expect(pageErrors).toEqual([]);
  });
});
