import { expect, test } from "@playwright/test";

// Minimal 1x1 transparent PNG bytes
const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

test.describe("Phase 1 guest booking & receipt E2E", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
  });

  test("loads pre-seeded receipt VL-8492 directly and handles unknown code VL-0000 gracefully", async ({
    page,
  }) => {
    await page.goto("/receipt/VL-8492");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");
    await expect(page.locator("main")).toContainText("Camille Santos");
    await expect(page.locator("main")).toContainText("Court 1 · Indoor (2 Hours)");
    await expect(page.locator("main")).toContainText("₱1,700");
    await expect(page.locator("main")).toContainText("₱680");
    await expect(page.locator("main")).toContainText("₱1,020");

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");

    await page.goto("/receipt/VL-0000");
    await expect(page.locator("main")).toContainText("Receipt Not Found");
  });

  test("submits a Court 1 booking with PNG proof, survives refresh, and marks slots Reserved", async ({
    page,
  }) => {
    await page.goto("/pickleball");

    const summary = page.getByLabel("Your Booking Summary");
    await expect(summary).toContainText("Court 1 · Indoor");
    await expect(summary).toContainText("Pick at least 1 hour");
    await expect(
      page.locator('button[data-slot-state="selected"]'),
    ).toHaveCount(0);

    // Selecting non-adjacent morning + evening slots keeps both selected
    await page.locator('button[data-slot-hour="8"]').click();
    await page.locator('button[data-slot-hour="20"]').click();
    await expect(page.locator('button[data-slot-hour="8"]')).toHaveAttribute(
      "data-slot-state",
      "selected",
    );
    await expect(page.locator('button[data-slot-hour="20"]')).toHaveAttribute(
      "data-slot-state",
      "selected",
    );
    await expect(summary).toContainText("8:00 – 9:00 AM, 8:00 – 9:00 PM");
    await expect(summary).toContainText("₱1,500");

    // Deselect morning + evening, then pick 4–6 PM for the checkout flow
    await page.locator('button[data-slot-hour="8"]').click();
    await page.locator('button[data-slot-hour="20"]').click();
    await page.locator('button[data-slot-hour="16"]').click();
    await page.locator('button[data-slot-hour="17"]').click();

    await expect(summary).toContainText("₱1,700");
    await expect(summary).toContainText("₱680");
    await expect(summary).toContainText("₱1,020");

    await summary
      .getByRole("button", { name: /Proceed to Reservation \(₱680\)/i })
      .click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await expect(drawer).toBeVisible();

    // Blank submission shows inline errors and stays in drawer
    await drawer
      .getByRole("button", { name: /Complete Reservation/i })
      .click();
    await expect(drawer).toContainText("Enter your full name.");
    await expect(drawer).toContainText(
      "Upload or paste a GCash/Maya payment screenshot.",
    );

    // Fill valid guest info and upload PNG fixture
    await drawer.getByLabel("Full Name").fill("Paolo Cruz");
    await drawer.getByLabel(/Email/i).fill("paolo.cruz@example.com");
    await drawer.getByLabel(/Mobile/i).fill("+63 900 123 4567");
    await drawer.locator('input[type="file"]').setInputFiles({
      name: "gcash-proof-680.png",
      mimeType: "image/png",
      buffer: TINY_PNG_BUFFER,
    });

    await expect(drawer).toContainText("gcash-proof-680.png");

    await drawer
      .getByRole("button", { name: /Complete Reservation/i })
      .click();

    await expect(page).toHaveURL(/\/receipt\/VL-\d{4}$/);
    const codeText = (
      await page.getByRole("heading", { level: 1 }).textContent()
    )?.trim();
    expect(codeText).toMatch(/^VL-\d{4}$/);

    await expect(page.locator("main")).toContainText("Paolo Cruz");
    await expect(page.locator("main")).toContainText("₱1,700");
    await expect(page.locator("main")).toContainText("₱680");
    await expect(page.locator("main")).toContainText("₱1,020");

    // Survives hard browser refresh
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      codeText ?? "",
    );
    await expect(page.locator("main")).toContainText("Paolo Cruz");

    // Court 1 4–6 PM slots are now marked Reserved on /pickleball
    await page.goto("/pickleball");
    const slot16 = page.locator('button[data-slot-hour="16"]');
    const slot17 = page.locator('button[data-slot-hour="17"]');
    await expect(slot16).toBeDisabled();
    await expect(slot16).toContainText("Reserved");
    await expect(slot17).toBeDisabled();
    await expect(slot17).toContainText("Reserved");
  });

  test("opens CheckoutDrawer from Wellness with 2 spots (₱1,700 -> ₱680 deposit)", async ({
    page,
  }) => {
    await page.goto("/wellness");
    await page.getByLabel("Spots for Reformer Pilates").selectOption("2");
    await page.getByRole("button", { name: /Reserve ₱1,700/i }).click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Reformer Pilates (2 Spots)");
    await expect(drawer).toContainText("₱1,700");
    await expect(drawer).toContainText("₱680");
    await expect(drawer).toContainText("₱1,020");
  });
});
