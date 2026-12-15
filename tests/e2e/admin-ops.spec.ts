import { expect, test } from "@playwright/test";

test.describe("Admin Operations & 2-Step Simulated QRPh Gateway", () => {
  test("staff signs into /admin and marks 60% venue balance paid on VL-8492", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Staff Admin Sign In",
    );

    await page.getByLabel("Staff Passcode").fill("WRONG");
    await page.getByRole("button", { name: "Sign In to Front Desk" }).click();
    await expect(page.getByText(/Invalid passcode/i)).toBeVisible();

    await page.getByLabel("Staff Passcode").fill("VOLEA-2026");
    await page.getByRole("button", { name: "Sign In to Front Desk" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Club Occupancy & Bookings",
    );

    await page.getByRole("button", { name: "VL-8492" }).click();
    const dialog = page.getByRole("dialog", {
      name: "Booking details for VL-8492",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("QRPh Webhook Verified")).toBeVisible();

    await dialog.getByRole("button", { name: "Mark 60% Balance Paid" }).click();
    await expect(
      dialog.getByText("Completed (100% Paid)", { exact: true }),
    ).toBeVisible();

    await page.goto("/receipt/VL-8492");
    await expect(
      page.getByText("Completed (100% Paid)", { exact: true }),
    ).toBeVisible();
  });

  test("2-step QRPh gateway blocks failed payment, confirms on paid webhook, and admin cancel releases slot", async ({
    page,
  }) => {
    await page.goto("/pickleball");
    const tomorrowBtn = page.locator("button[data-date-id]").nth(1);
    await tomorrowBtn.click();

    const firstOpen = page
      .locator('button[data-court-id="court-1"][data-slot-state="open"]')
      .first();
    await expect(firstOpen).toBeVisible();
    const bookedHour = await firstOpen.getAttribute("data-slot-hour");
    expect(bookedHour).toBeTruthy();
    await firstOpen.click();

    await page
      .getByLabel("Your Booking Summary")
      .getByRole("button", { name: /Reserve Court/i })
      .click();

    const drawer = page.getByRole("dialog", { name: "Guest Booking Checkout" });
    await drawer.getByLabel("Full Name").fill("Elena Navarro");
    await drawer.getByLabel(/Email/i).fill("elena@example.com");
    await drawer.getByLabel(/Mobile/i).fill("+63 917 555 2026");
    await drawer.getByRole("radio", { name: /GCash/i }).click();
    await drawer
      .getByRole("button", { name: /Proceed to GCash Payment/i })
      .click();

    // Gateway screen: simulate failed payment first — transitions to dedicated failed screen
    await expect(drawer).toContainText("Awaiting GCash Scan");
    await drawer
      .getByRole("button", { name: /Simulate Failed/i })
      .click();
    await expect(drawer).toContainText("Payment Failed or Cancelled");
    await expect(drawer).toContainText("No booking was created");
    await expect(page).toHaveURL(/\/pickleball/);

    // Retry payment -> returns to QR scan screen -> simulate successful scan
    await drawer
      .getByRole("button", { name: /Try GCash Payment Again/i })
      .click();
    await expect(drawer).toContainText("Awaiting GCash Scan");
    await drawer
      .getByRole("button", { name: /Simulate Successful Scan/i })
      .click();

    await expect(page).toHaveURL(/\/receipt\/VL-\d{4}/);
    const code = (
      await page.getByRole("heading", { level: 1 }).innerText()
    ).trim();
    await expect(
      page.getByText("Confirmed (40% Paid)", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("main")).toContainText("GCASH-");

    // Admin cancels with reason -> releases slot
    await page.goto("/admin");
    await page.getByRole("button", { name: /Enter Demo Front Desk/i }).click();
    await page.getByRole("button", { name: code }).click();

    const dialog = page.getByRole("dialog", {
      name: `Booking details for ${code}`,
    });
    await expect(dialog.getByText("GCash Webhook Verified")).toBeVisible();

    await dialog
      .getByRole("button", { name: "Cancel & Release Slot" })
      .click();
    await dialog
      .getByLabel(/Reason/i)
      .fill("Guest requested cancellation 24h prior");
    await dialog
      .getByRole("button", { name: "Confirm Cancel & Release Slot" })
      .click();
    await expect(
      dialog.getByText("Cancelled / Refunded", { exact: true }),
    ).toBeVisible();

    await page.goto(`/receipt/${code}`);
    await expect(
      page.getByText("Cancelled / Refunded", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/Guest requested cancellation 24h prior/).first(),
    ).toBeVisible();

    await page.goto("/pickleball");
    await page.locator("button[data-date-id]").nth(1).click();
    await expect(
      page.locator(
        `button[data-court-id="court-1"][data-slot-hour="${bookedHour}"]`,
      ),
    ).toHaveAttribute("data-slot-state", "open");
  });
});
