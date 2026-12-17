import { expect, type Page, test } from "@playwright/test";

const scenes = [
  ["home", "/", 1440, 900],
  ["button", "/example-button", 1440, 900],
  ["search", "/zh/example-button", 1024, 768],
  ["theme", "/zh/example-theme-preferences", 1440, 900],
  ["form", "/zh/pattern-edit", 390, 844],
  ["dialog", "/example-dialog", 1024, 768],
  ["tree", "/zh/example-tree", 768, 1024],
  ["list", "/pattern-list", 1024, 768],
  ["table", "/example-data-table", 1440, 900],
  ["settings", "/pattern-settings", 1280, 720],
  ["appearance", "/zh/example-button", 1440, 900],
] as const;

async function setDensity(page: Page, name: string, value: string) {
  await page.locator(".web-style-button").click();
  const panel = page.locator(".web-appearance");
  await panel.getByRole("button", { name, exact: true }).click();
  await expect(page.locator(".catalog-preview")).toHaveAttribute(
    "data-density",
    value,
  );
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
}

for (const [name, path, width, height] of scenes) {
  test(`@visual docs-${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2026-01-15T12:00:00Z"));
    await page.setViewportSize({ width, height });
    const dark = name === "tree" || name === "settings";
    await page.emulateMedia({ colorScheme: dark ? "dark" : "light" });
    await page.goto(path);
    const preview = page.locator(".catalog-preview");
    if (name === "home") {
      await expect(page.locator(".home-workbench table")).toBeVisible();
    } else {
      await expect(preview.locator(":scope > *").first()).toBeVisible();
      await expect(preview).toHaveAttribute(
        "data-theme",
        dark ? "dark" : "light",
      );
    }
    switch (name) {
      case "theme":
        await preview.getByText("深色", { exact: true }).click();
        await preview.getByText("宽松", { exact: true }).click();
        await expect(preview).toHaveAttribute("data-theme", "dark");
        await expect(preview).toHaveAttribute("data-density", "spacious");
        await expect(page.locator("html")).toHaveAttribute(
          "data-density",
          "standard",
        );
        break;
      case "settings":
        await setDensity(page, "Compact", "compact");
        break;
      case "form":
        await setDensity(page, "宽松", "spacious");
        break;
      case "appearance": {
        await page.locator(".web-style-button").click();
        const sample = page
          .locator(".web-appearance")
          .getByRole("button", { name: "液态玻璃" });
        await sample.click();
        await expect(sample).toHaveAttribute("aria-pressed", "true");
        break;
      }
      case "search": {
        await page.keyboard.press("Control+k");
        const dialog = page.getByRole("dialog", { name: "搜索文档" });
        await dialog.getByRole("combobox").fill("tree");
        await expect(
          dialog.getByRole("option", { selected: true }),
        ).toBeVisible();
        break;
      }
      case "dialog":
        await preview
          .getByRole("button", { name: "Open dialog" })
          .press("Enter");
        await expect(
          page.getByRole("dialog").getByRole("textbox"),
        ).toBeFocused();
        break;
      case "tree":
        await expect(
          preview.getByRole("treeitem", { selected: true }),
        ).toBeVisible();
        break;
    }
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.fonts.ready.then(() => null));
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await expect(page).toHaveScreenshot(`docs-${name}.png`);
  });
}
