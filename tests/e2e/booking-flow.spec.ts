import { expect, test } from "@playwright/test";

// Minimal 1x1 transparent PNG bytes
const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

test.describe("Guest booking & receipt E2E", () => {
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
    await expect(
      page.getByRole("button", { name: /Add to Calendar \(\.ics\)/i }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");

    await page.goto("/receipt/VL-0000");
    await expect(page.locator("main")).toContainText("Receipt Not Found");
  });

  test("submits a court booking from the availability grid, survives refresh, and marks slot Reserved", async ({
    page,
  }) => {
    await page.goto("/pickleball");

    // Pick tomorrow so all 16 hours are open for future selection regardless of test run time
    const tomorrowBtn = page.locator("button[data-date-id]").nth(1);
    const tomorrowId = await tomorrowBtn.getAttribute("data-date-id");
    await tomorrowBtn.click();

    const summary = page.getByLabel("Your Booking Summary");
    await expect(summary).toContainText("Booking summary");
    await expect(summary).toContainText("No court selected yet");
    await expect(summary).toContainText("Pick a court & time to begin");

    // Wait for availability grid to finish loading and click the first open slot on Court 1
    const firstOpen = page
      .locator('button[data-court-id="court-1"][data-slot-state="open"]')
      .first();
    await expect(firstOpen).toBeVisible();
    const bookedHour = await firstOpen.getAttribute("data-slot-hour");
    expect(bookedHour).toBeTruthy();

    await firstOpen.click();
    await expect(
      page.locator(
        `button[data-court-id="court-1"][data-slot-hour="${bookedHour}"]`,
      ),
    ).toHaveAttribute("data-slot-state", "selected");

    // Also add 1 paddle rental (₱150) and verify indoor balls are included free
    await expect(summary).toContainText("Included Free");
    await summary.getByRole("button", { name: "Increase paddle rentals" }).click();
    await expect(summary.getByTestId("paddle-count")).toHaveText("1");
    await expect(summary).toContainText("Paddle rental (1 × ₱150)");

    await summary.getByRole("button", { name: /Reserve Court/i }).click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Concept demo");
    await expect(drawer).toContainText(/Hold \d{2}:\d{2}/);

    // Blank submission shows inline errors and stays in drawer
    await drawer
      .getByRole("button", { name: /Proceed to QRPh Payment/i })
      .click();
    await expect(drawer).toContainText("Enter your full name.");
    await expect(drawer).toContainText("Enter a valid email address");

    // Fill valid guest info (zero signup, zero screenshot upload)
    await drawer.getByLabel("Full Name").fill("Paolo Cruz");
    await drawer.getByLabel(/Email/i).fill("paolo.cruz@example.com");
    await drawer.getByLabel(/Mobile/i).fill("+63 900 123 4567");

    // Step 2: Opens simulated QRPh gateway screen — does NOT confirm until webhook fires
    await drawer
      .getByRole("button", { name: /Proceed to QRPh Payment/i })
      .click();
    await expect(drawer).toContainText("Awaiting QRPh Scan");

    // Trigger simulated successful webhook scan
    await drawer
      .getByRole("button", { name: /Simulate Successful Scan/i })
      .click();

    await expect(page).toHaveURL(/\/receipt\/VL-\d{4}$/);
    const codeText = (
      await page.getByRole("heading", { level: 1 }).textContent()
    )?.trim();
    expect(codeText).toMatch(/^VL-\d{4}$/);

    await expect(page.locator("main")).toContainText("Paolo Cruz");
    await expect(page.locator("main")).toContainText("Confirmed (40% Paid)");

    // Survives hard browser refresh
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      codeText ?? "",
    );
    await expect(page.locator("main")).toContainText("Paolo Cruz");

    // Revisit /pickleball on tomorrow's date and verify the booked slot is now Reserved
    await page.goto("/pickleball");
    await page.locator(`button[data-date-id="${tomorrowId}"]`).click();
    const reservedSlot = page.locator(
      `button[data-court-id="court-1"][data-slot-hour="${bookedHour}"]`,
    );
    await expect(reservedSlot).toBeDisabled();
    await expect(reservedSlot).toHaveAttribute("data-slot-state", "reserved");
  });

  test("requires explicit spot selection before opening CheckoutDrawer on Wellness", async ({
    page,
  }) => {
    await page.goto("/wellness");
    const firstSelect = page.locator('select[aria-label^="Spots for "]').first();
    await expect(firstSelect).toBeVisible();
    await expect(firstSelect).toHaveValue("0");

    // Reserve button stays disabled until spots are explicitly chosen
    const selectSpotsBtn = page
      .getByRole("button", { name: "Select spots" })
      .first();
    await expect(selectSpotsBtn).toBeDisabled();

    await firstSelect.selectOption("1");
    const reserveBtn = page.getByRole("button", { name: /Reserve ₱850/i }).first();
    await expect(reserveBtn).toBeEnabled();
    await reserveBtn.click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText("Concept demo");
  });

  test("switches exclusively between Group Studio Classes and 1-on-1 Coaches tabs on Wellness", async ({
    page,
  }) => {
    await page.goto("/wellness");

    const classesTab = page.getByRole("tab", { name: "Group Studio Classes" });
    const coachesTab = page.getByRole("tab", { name: "1-on-1 Coaches" });

    await expect(classesTab).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByRole("heading", { name: /Group Studio Classes/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "1-on-1 Private Coaches" }),
    ).toHaveCount(0);
    await expect(page.locator("main")).toContainText("spots left");

    await coachesTab.click();
    await expect(coachesTab).toHaveAttribute("aria-selected", "true");
    await expect(
      page.getByRole("heading", { name: "1-on-1 Private Coaches" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Group Studio Classes/i }),
    ).toHaveCount(0);
    await expect(page.locator("main")).toContainText("slots left");
  });
});
