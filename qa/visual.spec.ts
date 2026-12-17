import { expect, test } from "@playwright/test";

const scenes = [
  {
    name: "review",
    width: 1440,
    height: 900,
    theme: "light",
    density: "standard",
  },
  {
    name: "window",
    width: 1280,
    height: 720,
    theme: "dark",
    density: "compact",
    route: "/review-window",
  },
  {
    name: "flat",
    width: 1024,
    height: 768,
    theme: "light",
    density: "standard",
    appearance: "flat",
  },
  {
    name: "tablet",
    width: 768,
    height: 1024,
    theme: "dark",
    density: "standard",
    appearance: "frosted",
  },
  {
    name: "mobile",
    width: 390,
    height: 844,
    theme: "light",
    density: "spacious",
    route: "/zh/review-full",
  },
  {
    name: "embedded",
    width: 1280,
    height: 720,
    theme: "light",
    density: "standard",
    route: "/example-workbench",
  },
  {
    name: "brand",
    width: 1024,
    height: 768,
    theme: "light",
    density: "standard",
    route: "/review-page",
  },
] as const;

for (const scene of scenes) {
  test(`@visual ${scene.name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-01-15T12:00:00Z"));
    await page.setViewportSize({ width: scene.width, height: scene.height });
    await page.emulateMedia({
      reducedMotion: "reduce",
      colorScheme: scene.theme,
    });
    await page.goto("route" in scene ? scene.route : "/review-full");
    const embedded = scene.name === "embedded";
    const target = page.locator(embedded ? "[data-review]" : ".review-example");
    await expect(target.locator("article")).toBeVisible();
    await page
      .locator(embedded ? ".catalog-preview" : ".review-example")
      .evaluate((host, scene) => {
        host.dataset.theme = scene.theme;
        host.dataset.density = scene.density;
        host.style.colorScheme = scene.theme;
        if ("appearance" in scene) host.dataset.appearance = scene.appearance;
        if (scene.name === "brand") {
          host.style.setProperty("--iquji-color-action-primary", "#2457a7");
          host.style.setProperty("--iquji-color-accent", "#2457a7");
          host.style.setProperty("--iquji-color-accent-strong", "#123e80");
          host.style.setProperty("--iquji-color-accent-soft", "#eaf1ff");
          host.style.setProperty("--iquji-color-focus", "#2457a7");
        }
      }, scene);
    await page.evaluate(() => document.fonts.ready.then(() => null));
    await expect(target).toHaveScreenshot(`${scene.name}.png`);
  });
}
