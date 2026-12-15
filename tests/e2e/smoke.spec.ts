import { expect, test } from "@playwright/test";

const NAVBAR_ROUTES = [
  {
    label: "Home",
    path: "/",
    heading: "Indoor pickleball, studio wellness & a courtside cafe.",
  },
  { label: "Pickleball", path: "/pickleball", heading: "Reserve a Court" },
  {
    label: "Wellness",
    path: "/wellness",
    heading: "Classes & 1-on-1 Coaching",
  },
  {
    label: "Cafe",
    path: "/cafe",
    heading: "Courtside Espresso, Matcha & Bowls",
  },
  { label: "Contact", path: "/contact", heading: "Visit Volea" },
] as const;

test.describe("Phase 0+1 smoke navigation", () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
  });

  test("renders all 5 navbar routes cleanly with local logo and shared chrome", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");

    await expect(page).toHaveTitle("Volea | Indoor Pickleball, Wellness & Cafe");
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      "/images/volea-favicon.png",
    );

    const logo = page.locator('header img[alt="Volea logo"]');
    await expect(logo).toBeVisible();
    const logoLoaded = await logo.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
    );
    expect(logoLoaded).toBe(true);

    const primaryNav = page.getByRole("navigation", { name: "Primary" });

    for (const route of NAVBAR_ROUTES) {
      const link = primaryNav.getByRole("link", {
        name: route.label,
        exact: true,
      });
      await link.click();
      await expect(page).toHaveURL(route.path);
      await expect(link).toHaveAttribute("aria-current", "page");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        route.heading,
      );
      await expect(page.locator("footer")).toContainText(
        "© 2026 Volea Sports & Wellness Club · Tanay, Rizal, Philippines",
      );

      await expect(page.locator("main .hero-enter").first()).toBeVisible();
      const reveals = page.locator("main .scroll-reveal");
      expect(await reveals.count()).toBeGreaterThan(0);
      await reveals.first().scrollIntoViewIfNeeded();
      await expect(reveals.first()).toHaveAttribute("data-revealed", "true");

      if (route.path === "/pickleball") {
        await expect(reveals).toHaveCount(4);
      }
    }

    await page.goto("/receipt/VL-8492");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");

    expect(errors).toEqual([]);
  });
});
