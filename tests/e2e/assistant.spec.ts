import { expect, test } from "@playwright/test";

test.describe("Volea AI Club Assistant", () => {
  test("opens Ask Volea drawer, sends starter prompt, renders reply, and closes on Escape", async ({
    page,
  }) => {
    await page.route("**/api/assistant", async (route) => {
      const payload = route.request().postDataJSON() as { message?: string };
      expect(payload.message).toBe(
        "Tell me about the facilities & operating hours",
      );
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          reply:
            "Courts are open daily 6:00 AM – 10:00 PM at ₱650/hr off-peak and ₱850/hr prime.",
        }),
      });
    });

    await page.goto("/");

    const trigger = page.getByRole("button", {
      name: "Open Volea AI Assistant",
    });
    await expect(trigger).toBeVisible();
    await page.waitForTimeout(200);
    await expect(trigger).not.toBeFocused();
    await trigger.click();

    const dialog = page.getByRole("dialog", { name: "Volea AI Assistant" });
    await expect(dialog).toBeVisible();

    await dialog
      .getByRole("button", {
        name: "Tell me about the facilities & operating hours",
      })
      .click();

    await expect(dialog).toContainText(
      "Courts are open daily 6:00 AM – 10:00 PM at ₱650/hr off-peak and ₱850/hr prime.",
    );

    // Focus stays trapped inside the modal dialog across repeated Tab presses (M-08)
    for (let i = 0; i < 6; i += 1) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) =>
        el.contains(document.activeElement),
      );
      expect(inside).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
