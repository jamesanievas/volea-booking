import { expect, test } from "@playwright/test";

test.describe("Admin Operations & Automated QRPh Flow", () => {
  test("guest chats on auto-confirmed receipt with zero signup, staff marks 60% paid and replies in /admin", async ({
    page,
  }) => {
    // 1. Open seeded receipt VL-8492 (already auto-confirmed via QRPh) and send a message
    await page.goto("/receipt/VL-8492");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");
    await expect(
      page.getByText("Confirmed (40% Paid)", { exact: true }),
    ).toBeVisible();

    await page
      .getByLabel("Message front desk")
      .fill("Hi reception, can we borrow 2 paddles when we arrive?");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(
      page.getByText("Hi reception, can we borrow 2 paddles when we arrive?"),
    ).toBeVisible();

    // 2. Open /admin — gated behind Staff Sign In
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

    // 3. Unread badge is visible on VL-8492; open detail drawer
    await expect(page.getByText("1 new")).toBeVisible();
    await page.getByRole("button", { name: "VL-8492" }).click();

    const dialog = page.getByRole("dialog", {
      name: "Booking details for VL-8492",
    });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("QRPh Webhook Verified")).toBeVisible();
    await expect(
      dialog.getByText("Hi reception, can we borrow 2 paddles when we arrive?"),
    ).toBeVisible();

    // 4. Reply to guest and mark 60% venue balance paid (no manual deposit approval needed!)
    await dialog
      .getByLabel("Reply to guest for VL-8492")
      .fill("Yes! 2 paddles reserved for you at reception.");
    await dialog.getByRole("button", { name: "Send" }).click();
    await expect(
      dialog.getByText("Yes! 2 paddles reserved for you at reception."),
    ).toBeVisible();

    await dialog.getByRole("button", { name: "Mark 60% Balance Paid" }).click();
    await expect(
      dialog.getByText("Completed (100% Paid)", { exact: true }),
    ).toBeVisible();

    // 5. Return to guest receipt VL-8492 and verify updated status & staff reply
    await page.goto("/receipt/VL-8492");
    await expect(
      page.getByText("Completed (100% Paid)", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Yes! 2 paddles reserved for you at reception."),
    ).toBeVisible();
  });

  test("new QRPh checkout auto-confirms immediately and cancelling in /admin releases the slot", async ({
    page,
  }) => {
    // 1. Book an available future court slot via automated QRPh checkout (zero signup, zero screenshot)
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
    await drawer.getByRole("button", { name: /Pay via GCash/i }).click();

    await expect(page).toHaveURL(/\/receipt\/VL-\d{4}/);
    const code = (
      await page.getByRole("heading", { level: 1 }).innerText()
    ).trim();

    // Immediately auto-confirmed via webhook without waiting for admin
    await expect(
      page.getByText("Confirmed (40% Paid)", { exact: true }),
    ).toBeVisible();
    await expect(page.locator("main")).toContainText("GCASH-");

    // 2. Open /admin, sign in via demo button, inspect webhook ref, and cancel with reason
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

    // 3. Guest receipt shows cancellation reason
    await page.goto(`/receipt/${code}`);
    await expect(
      page.getByText("Cancelled / Refunded", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(/Guest requested cancellation 24h prior/).first(),
    ).toBeVisible();

    // 4. Released slot is open again on /pickleball
    await page.goto("/pickleball");
    await page.locator("button[data-date-id]").nth(1).click();
    await expect(
      page.locator(
        `button[data-court-id="court-1"][data-slot-hour="${bookedHour}"]`,
      ),
    ).toHaveAttribute("data-slot-state", "open");
  });
});
