import { expect, test } from "@playwright/test";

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

    // Blank submission shows inline errors with role="alert" and aria-describedby (M-09)
    await drawer
      .getByRole("button", { name: /Proceed to QRPh Payment/i })
      .click();
    await expect(drawer.getByRole("alert")).toHaveCount(3);
    await expect(drawer.getByLabel("Full Name")).toHaveAttribute(
      "aria-describedby",
      "guest-name-error",
    );
    await expect(drawer.getByLabel(/Email/i)).toHaveAttribute(
      "aria-describedby",
      "guest-email-error",
    );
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

  test("explains single-court limit when switching from Court 1 to Court 2", async ({
    page,
  }) => {
    await page.goto("/pickleball");
    await page.locator("button[data-date-id]").nth(1).click();

    const firstOpenCourt1 = page
      .locator('button[data-court-id="court-1"][data-slot-state="open"]')
      .first();
    const firstOpenCourt2 = page
      .locator('button[data-court-id="court-2"][data-slot-state="open"]')
      .first();

    await expect(firstOpenCourt1).toBeVisible();
    const court1Hour = await firstOpenCourt1.getAttribute("data-slot-hour");
    const court2Hour = await firstOpenCourt2.getAttribute("data-slot-hour");
    expect(court1Hour).toBeTruthy();
    expect(court2Hour).toBeTruthy();

    const court1Slot = page.locator(
      `button[data-court-id="court-1"][data-slot-hour="${court1Hour}"]`,
    );
    const court2Slot = page.locator(
      `button[data-court-id="court-2"][data-slot-hour="${court2Hour}"]`,
    );

    await court1Slot.click();
    await expect(court1Slot).toHaveAttribute("data-slot-state", "selected");
    await expect(page.getByTestId("summary-hours-badge")).toHaveText("1 hr");
    await expect(page.getByTestId("court-switch-notice")).toHaveCount(0);

    await court2Slot.click();
    await expect(court1Slot).toHaveAttribute("data-slot-state", "open");
    await expect(court2Slot).toHaveAttribute("data-slot-state", "selected");

    const notice = page.getByTestId("court-switch-notice");
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("Switched from Court 1 to Court 2");
    await expect(notice).toContainText(
      "only one court can be booked per reservation",
    );

    await notice.getByRole("button", { name: "Dismiss notice" }).click();
    await expect(notice).toHaveCount(0);
  });

  test("alerts user when selections span Morning and Afternoon and enforces 4-hour cap with notice", async ({
    page,
  }) => {
    await page.goto("/pickleball");
    await page.locator("button[data-date-id]").nth(1).click();

    // Pick 1 Morning slot on Court 1
    const morningSlot = page
      .locator('button[data-court-id="court-1"][data-slot-state="open"]')
      .first();
    await expect(morningSlot).toBeVisible();
    await morningSlot.click();
    await expect(page.getByTestId("period-count-morning")).toHaveText("1");
    await expect(page.getByTestId("cross-period-banner")).toHaveCount(0);

    // Switch to Afternoon tab — banner reminds user of hidden Morning selection
    await page.getByRole("tab", { name: /^Afternoon/i }).click();
    const banner = page.getByTestId("cross-period-banner");
    await expect(banner).toBeVisible();
    await expect(banner).toContainText("Court 1 has 1 slot selected in Morning");

    // Pick 1 Afternoon slot on Court 1 — banner reflects Morning & Afternoon
    const afternoonOpen = page.locator(
      'button[data-court-id="court-1"][data-slot-state="open"]',
    );
    await expect(afternoonOpen.first()).toBeVisible();
    await afternoonOpen.first().click();
    await expect(page.getByTestId("period-count-afternoon")).toHaveText("1");
    await expect(banner).toContainText(
      "Court 1 selected across Morning & Afternoon",
    );
    await expect(page.getByTestId("summary-hours-badge")).toHaveText("2 hrs");

    // Fill up to 4 hours total, then click a 5th open slot to trigger 4-hour cap notice
    await afternoonOpen.first().click();
    await afternoonOpen.first().click();
    await expect(page.getByTestId("summary-hours-badge")).toHaveText("4 hrs");

    const fifthOpen = page
      .locator('button[data-court-id="court-1"][data-slot-state="open"]')
      .first();
    await fifthOpen.click();
    const capNotice = page.getByTestId("max-hours-notice");
    await expect(capNotice).toBeVisible();
    await expect(capNotice).toContainText("Maximum of 4 hours");

    // Remove the Morning slot directly from the cross-period banner
    await banner.getByRole("button", { name: /^Remove \d+:\d+ AM/i }).click();
    await expect(page.getByTestId("period-count-morning")).toHaveCount(0);
    await expect(banner).toHaveCount(0);
    await expect(page.getByTestId("summary-hours-badge")).toHaveText("3 hrs");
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

  test("reloads /wellness after a class booking without React hydration errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/wellness");
    const firstSelect = page.locator('select[aria-label^="Spots for "]').first();
    await expect(firstSelect).toBeVisible();
    await firstSelect.selectOption("1");
    await page.getByRole("button", { name: /Reserve ₱/i }).first().click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await drawer.getByLabel("Full Name").fill("Elena Cruz");
    await drawer.getByLabel(/Email/i).fill("elena@example.com");
    await drawer.getByLabel(/Mobile/i).fill("+63 917 555 1234");
    await drawer.getByRole("button", { name: /Proceed to QRPh Payment/i }).click();
    await drawer.getByRole("button", { name: /Simulate Successful Scan/i }).click();
    await page.waitForURL(/\/receipt\/VL-\d{4}/);

    await page.goto("/wellness");
    await page.reload();
    await expect(page.getByRole("heading", { name: /Classes & 1-on-1 Coaching/i })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
