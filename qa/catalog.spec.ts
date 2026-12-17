import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync } from "node:fs";

test("@browser dialog keeps keyboard focus inside the local scope and restores its trigger", async ({
  page,
}) => {
  await page.goto("/example-dialog");
  const scope = page.locator(".catalog-preview");
  const trigger = scope.getByRole("button", { name: "Open dialog" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = scope.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (const key of ["Shift+Tab", "Tab", "Tab", "Tab", "Tab"]) {
    await page.keyboard.press(key);
    await expect(dialog.locator(":focus")).toHaveCount(1);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

for (const [prefix, label] of [
  ["", "Page pattern"],
  ["/zh", "页面模式"],
]) {
  test(`@browser ${label} fits a narrow viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(prefix + "/patterns");
    await expect(
      page.locator(".pattern-gallery").getByLabel(label),
    ).toBeVisible();
    const gallery = page.locator(".pattern-gallery");
    await expect(gallery.locator("section.pattern-stage")).toBeVisible();
    expect(
      await gallery.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

for (const [name, selector] of [
  ["/patterns", ".pattern-gallery"],
  ["/example-button", ".catalog-preview"],
  ["/example-date-picker", ".catalog-preview"],
]) {
  test(`@a11y ${name}`, async ({ page }) => {
    await page.goto(name);
    await expect(
      page.locator(selector).locator("button").first(),
    ).toBeVisible();
    const result = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  });
}

const examples = readdirSync("preview/doc_build")
  .filter((file) => file.startsWith("example-") && file.endsWith(".html"))
  .sort();
for (const prefix of ["/", "/zh/"]) {
  test(`@browser all interactive routes in ${prefix}`, async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Catalog smoke runs on Chromium");
    test.setTimeout(180000);
    expect(examples.length).toBeGreaterThan(0);
    const errors: string[] = [];
    page.on("pageerror", (error) =>
      errors.push(page.url() + " " + error.message),
    );
    for (const file of examples) {
      const route = prefix + file.slice(0, -5);
      const response = await page.goto(route, {
        waitUntil: "domcontentloaded",
      });
      expect(response?.status(), route).toBe(200);
      await expect(
        page.locator(".guide-example__preview .catalog-preview > *").first(),
        route,
      ).toBeAttached();
    }
    expect(errors).toEqual([]);
  });
}
