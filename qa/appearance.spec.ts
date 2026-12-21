import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function appearance(page: Page, dark = false) {
  await page.goto("/zh/example-theme-appearance");
  const field = page.locator(".catalog-preview .iquji-input");
  await expect(field).toBeVisible();
  if (dark) {
    await page.getByRole("button", { name: "深色主题" }).click();
    await expect(page.locator(".catalog-preview")).toHaveAttribute(
      "data-theme",
      "dark",
    );
  }
  const trigger = page.locator(".web-style-button");
  const panel = page.locator("#web-appearance");
  const select = (name: string) =>
    panel.getByRole("button", { name, exact: true }).click();
  return { field, trigger, panel, select };
}

test("@browser switching styles preserves form state and uses the same settings across routes", async ({
  page,
}) => {
  const { field, trigger, panel, select } = await appearance(page);
  await field.fill("Unfinished draft");
  await trigger.click();
  await select("新粗野主义");
  await expect(field).toHaveCSS("border-width", "2px");
  await expect(
    panel.locator('[data-preset-id="neo-brutalism"]'),
  ).toHaveAttribute("aria-pressed", "true");
  await select("新拟态");
  await expect(field).toHaveCSS("box-shadow", /inset/);
  await select("液态玻璃");
  await select("宽松");
  await expect(field).toHaveCSS("height", "52px");
  await panel.locator('input[type="color"]').fill("#164591");
  await panel.getByRole("slider").first().press("ArrowLeft");
  await expect(field).toHaveCSS("border-radius", "21px");
  await expect(field).toHaveValue("Unfinished draft");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await page.reload();
  await expect(field).toHaveCSS("border-radius", "21px");
  await page.goto("/example-button");
  const submit = page
    .locator(".catalog-preview .iquji-button--primary")
    .first();
  await expect(submit).toHaveCSS("background-color", "rgb(22, 69, 145)");
  await expect(submit).toHaveCSS("height", "52px");
  await expect(submit).toHaveCSS("background-image", /linear-gradient/);
  const bench = await page.context().newPage();
  await bench.goto("/zh/review-full");
  const scope = bench.locator(".review-example");
  await expect(scope).toHaveAttribute("data-density", "spacious");
  await expect(scope).toHaveCSS("--iquji-radius-md", "21px");
  await trigger.click();
  await select("Reset");
  await expect(scope).toHaveAttribute("data-density", "standard");
  await expect(submit).toHaveCSS("background-color", "rgb(140, 28, 33)");
  await expect(submit).toHaveCSS("height", "44px");
  await bench.close();
});

test("@browser an explicit mode survives OS changes until system mode is restored", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const { trigger, panel } = await appearance(page);
  const preview = page.locator(".catalog-preview");
  await expect(preview).toHaveAttribute("data-theme", "dark");
  await trigger.click();
  await panel.locator('[data-mode="light"]').click();
  await panel.locator('[data-preset-id="linear"]').click();
  await expect(preview).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "light" });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await expect(preview).toHaveAttribute("data-theme", "light");
  await expect(preview).toHaveAttribute("data-preset", "linear");
  await trigger.click();
  await panel.locator('[data-mode="system"]').click();
  await expect(preview).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(preview).toHaveAttribute("data-theme", "light");
  await expect(preview).toHaveAttribute("data-preset", "linear");
});

test("@browser clipboard contains public CSS variables only", async ({
  page,
  context,
  browserName,
}) => {
  test.skip(
    browserName !== "chromium",
    "Clipboard permissions require Chromium",
  );
  const { trigger, select } = await appearance(page);
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });
  await trigger.click();
  await select("新拟态");
  await select("复制 CSS");
  const css = await page.evaluate(() => navigator.clipboard.readText());
  expect(css).toContain("--iquji-field-shadow: inset");
  expect(css).not.toMatch(/\.iquji-|\.web-|@import/);
  expect(css).toBe(await page.locator("#web-style").textContent());
});

test("@browser scrolling stays at the requested position before and after search", async ({
  page,
}) => {
  await page.goto("/zh/example-button");
  await expect(page.locator(".catalog-preview button").first()).toBeVisible();
  for (const target of [400, 800]) {
    await page.mouse.move(680, 360);
    await page.mouse.wheel(0, 400);
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(target - 50);
    // A delayed outline update used to pull the document back after wheel input.
    await page.waitForTimeout(450);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(target - 50);
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("combobox")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("combobox")).toBeHidden();
  }
});

test("@browser popovers inherit the local scope and settings has a single navigation", async ({
  page,
}) => {
  await page.goto("/zh/example-popover");
  const host = page.locator(".catalog-preview");
  await host.locator("button").first().click();
  await expect(host.locator(".iquji-popover-popup:visible")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/zh/pattern-settings");
  await expect(page.locator(".pattern-stage")).toBeVisible();
  await expect(page.locator(".pattern-picker")).toHaveCount(0);
  await page.goto("/zh/patterns");
  await expect(page.locator(".pattern-picker")).toBeVisible();
});

for (const [name, dark] of [
  ["黏土拟态", false],
  ["玻璃拟态", true],
  ["新拟态", false],
  ["液态玻璃", true],
] as const) {
  test(`@a11y appearance panel and form ${name}`, async ({ page }) => {
    const { trigger, select, panel } = await appearance(page, dark);
    await trigger.click();
    await select(name);
    await expect(
      panel.getByRole("button", { name, exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      violations.flatMap((v) =>
        v.nodes.map((n) => [v.id, n.target, n.failureSummary]),
      ),
    ).toEqual([]);
  });
}
for (const mode of ["light", "dark"] as const) {
  test(`@a11y every appearance preset in ${mode} mode`, async ({ page }) => {
    test.setTimeout(90000);
    const { trigger, panel } = await appearance(page);
    await trigger.click();
    await panel.locator(`[data-mode="${mode}"]`).click();
    const scope = page.locator(".catalog-preview");
    await expect(scope).toHaveAttribute("data-theme", mode);
    const samples = panel.locator("[data-preset-id]");
    await expect(samples).toHaveCount(16);
    for (const sample of await samples.all()) {
      const preset = await sample.getAttribute("data-preset-id");
      if (!preset) throw new Error("缺少风格标识");
      await sample.click();
      await expect(sample).toHaveAttribute("aria-pressed", "true");
      await expect(scope).toHaveAttribute("data-preset", preset);
      // 在颜色过渡结束时测量。样式表中的中间帧不代表任一风格的文字对比度。
      await page.evaluate(async () => {
        await document.fonts.ready;
        for (const animation of document.getAnimations())
          if (animation instanceof CSSTransition) animation.finish();
      });
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.flatMap((v) =>
          v.nodes.map((n) => [v.id, n.target, n.failureSummary]),
        ),
        `${mode} ${preset}`,
      ).toEqual([]);
    }
  });
}

for (const [width, path, cancel, remove] of [
  [1360, "/zh/example-confirm-dialog", "取消", "删除草稿"],
  [320, "/example-confirm-dialog", "Cancel", "Delete draft"],
] as const) {
  test(`@browser confirmation actions fit at ${width}px and return focus`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.goto(path);
    const trigger = page.locator(".catalog-preview button").first();
    await trigger.focus();
    await trigger.press("Enter");
    const actions = page.locator(".iquji-dialog__actions:visible");
    await expect(actions).toHaveCSS("flex-wrap", "wrap");
    const first = actions.getByRole("button", { name: cancel });
    const last = actions.getByRole("button", { name: remove });
    await expect(first).toBeFocused();
    await expect(last).toBeVisible();
    const [a, b] = await Promise.all([first.boundingBox(), last.boundingBox()]);
    if (!a || !b) throw new Error("Missing confirmation action");
    for (const rect of [a, b]) {
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(width);
      expect(rect.height).toBeGreaterThanOrEqual(36);
      expect(rect.y + rect.height).toBeLessThanOrEqual(820);
    }
    expect(a.x + a.width <= b.x || a.y + a.height <= b.y).toBe(true);
    await page.keyboard.press("Escape");
    await expect(actions).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
