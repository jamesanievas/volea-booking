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
        await expect(reveals).toHaveCount(3);
      }
    }

    await page.goto("/receipt/VL-8492");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("VL-8492");

    await page.goto("/admin");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Staff Admin Sign In",
    );
    await page.getByRole("button", { name: /Enter Demo Front Desk/i }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Club Occupancy & Bookings",
    );

    await page.goto("/does-not-exist-404");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "This page could not be found",
    );

    expect(errors).toEqual([]);
  });

  test("defers launch film download until scrolled into view, autoplays muted, and adjusts audio via volume slider and mute toggle", async ({
    page,
  }) => {
    const launchVideoRequests: string[] = [];
    page.on("request", (req) => {
      if (/\/videos\/volea-launch\.(mp4|webm)(\?|$)/.test(req.url())) {
        launchVideoRequests.push(req.url());
      }
    });

    await page.goto("/");

    const video = page.locator(
      'video[aria-label^="Volea club showcase film"]',
    );
    const slider = page.getByRole("slider", { name: "Launch film volume" });

    // Before scrolling to the showcase section, the video must not be fetched.
    expect(launchVideoRequests).toEqual([]);
    await expect(video.locator("source")).toHaveCount(0);

    await video.scrollIntoViewIfNeeded();

    await expect(video.locator("source")).toHaveAttribute(
      "src",
      "/videos/volea-launch.mp4",
    );
    await expect
      .poll(() => launchVideoRequests.length)
      .toBeGreaterThan(0);
    await expect(slider).toHaveValue("0");
    expect(await video.evaluate((el: HTMLVideoElement) => el.muted)).toBe(true);

    await page.getByRole("button", { name: "Unmute launch film" }).click();
    await expect(slider).toHaveValue("35");
    expect(
      await video.evaluate((el: HTMLVideoElement) => ({
        muted: el.muted,
        volume: Math.round(el.volume * 100),
      })),
    ).toEqual({ muted: false, volume: 35 });

    await slider.fill("60");
    await expect(slider).toHaveValue("60");
    await expect(slider).toHaveAttribute("aria-valuetext", "60%");
    expect(
      await video.evaluate((el: HTMLVideoElement) => ({
        muted: el.muted,
        volume: Math.round(el.volume * 100),
      })),
    ).toEqual({ muted: false, volume: 60 });

    await slider.fill("0");
    await expect(slider).toHaveAttribute("aria-valuetext", "Muted");
    expect(await video.evaluate((el: HTMLVideoElement) => el.muted)).toBe(true);

    await page.getByRole("button", { name: "Unmute launch film" }).click();
    await expect(slider).toHaveValue("60");
    expect(
      await video.evaluate((el: HTMLVideoElement) => ({
        muted: el.muted,
        volume: Math.round(el.volume * 100),
      })),
    ).toEqual({ muted: false, volume: 60 });
  });

  test("jumps to each cafe menu category and lists the full text menu", async ({
    page,
  }) => {
    await page.goto("/cafe");

    const catNav = page.getByRole("navigation", {
      name: "Cafe menu categories",
    });
    const espressoLink = catNav.getByRole("link", {
      name: "Espresso & Matcha",
    });
    const hydrationLink = catNav.getByRole("link", {
      name: "Hydration & Recovery",
    });
    const mealsLink = catNav.getByRole("link", { name: "Meals & Bowls" });

    await expect(espressoLink).toBeVisible();
    await expect(hydrationLink).toBeVisible();
    await expect(mealsLink).toBeVisible();

    await mealsLink.click();
    await expect(page).toHaveURL(/#meals-bowls$/);
    await expect(page.locator("#meals-bowls h2")).toBeInViewport();
    await expect(page.locator("#meals-bowls li")).toHaveCount(8);
    // 3 signature cards + 1 photo per category section
    await expect(page.locator("main img")).toHaveCount(6);
    await expect(page.locator("#meals-bowls img")).toHaveCount(1);
  });

  test("cycles home hero banner video through courts, wellness, and cafe automatically", async ({
    page,
  }) => {
    await page.goto("/");

    const banner = page.locator(
      '[aria-label="Volea indoor pickleball courts, wellness studio, and courtside cafe"]',
    );
    const video = banner.locator("video");
    const source = video.locator("source");

    await expect(banner.locator("button")).toHaveCount(0);
    await expect(source).toHaveAttribute("src", "/videos/volea-courts.mp4");

    await video.dispatchEvent("ended");
    await expect(source).toHaveAttribute("src", "/videos/volea-wellness.mp4");
    await expect(video).toHaveAttribute(
      "poster",
      "/images/volea_wellness_studio.webp",
    );

    await video.dispatchEvent("ended");
    await expect(source).toHaveAttribute("src", "/videos/volea-cafe.mp4");
    await expect(video).toHaveAttribute(
      "poster",
      "/images/volea_club_cafe.webp",
    );

    await video.dispatchEvent("ended");
    await expect(source).toHaveAttribute("src", "/videos/volea-courts.mp4");
  });

  test("keeps scroll-reveal animations revealed when scrolling past and back up", async ({
    page,
  }) => {
    await page.goto("/");

    const firstReveal = page.locator("main .scroll-reveal").first();
    await firstReveal.scrollIntoViewIfNeeded();
    await expect(firstReveal).toHaveAttribute("data-revealed", "true");

    // Scroll to the bottom so the first reveal exits above the viewport
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(firstReveal).toHaveAttribute("data-revealed", "true");

    // Scroll back up — it should remain revealed without resetting
    await firstReveal.scrollIntoViewIfNeeded();
    await expect(firstReveal).toHaveAttribute("data-revealed", "true");
  });

  test("renders all 5 primary routes at 390px mobile width without horizontal overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const route of NAVBAR_ROUTES) {
      await page.goto(route.path);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, `${route.path} overflowed horizontally`).toBeLessThanOrEqual(0);
    }
  });
});
