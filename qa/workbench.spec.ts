import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function review(page: Page, route = "/review-full") {
  const result = await page.goto(route);
  expect(result?.status()).toBe(200);
  const host = page.locator("[data-review]");
  await expect(host).toBeVisible();
  await page.evaluate(() => document.fonts.ready.then(() => null));
  return host;
}

for (const [width, height] of [
  [1280, 720],
  [390, 844],
]) {
  test(`@browser embedded view at ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const host = await review(page, "/example-workbench");
    await expect(host).toHaveCSS("height", "360px");
    await expect(host.locator(".iquji-workbench-shell")).toHaveCSS(
      "height",
      "360px",
    );
    await host.evaluate(
      (element, w) => {
        element.style.width = w + "px";
        element.style.maxWidth = "100%";
      },
      width === 1280 ? 458 : 300,
    );
    const toggle = host.getByRole("button", {
      name: "Review pane",
      exact: true,
    });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(
      host.getByRole("tab", { name: "City walk guide" }),
    ).toBeVisible();
    await toggle.click();
    await expect(toggle).toBeFocused();
    await expect(
      host.getByRole("region", { name: "Reading pane" }),
    ).toBeVisible();
    await expect(host.locator("[hidden] :focus")).toHaveCount(0);
    expect(
      await host.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        const actions = [
          ...element.querySelectorAll<HTMLElement>(
            ".iquji-split-view__toolbar button",
          ),
        ];
        return actions
          .filter((button) => {
            const b = button.getBoundingClientRect();
            return (
              b.width < 24 ||
              b.height < 24 ||
              b.left < bounds.left ||
              b.right > bounds.right
            );
          })
          .map((button) => button.getAttribute("aria-label"));
      }),
    ).toEqual([]);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test("@browser keyboard resizing uses actual pane sizes and remembers preferences", async ({
  page,
}) => {
  const host = await review(page);
  const panes = host.locator(".iquji-split-view__panes");
  await panes.evaluate((element) => {
    element.style.width = "940px";
  });
  const divider = host.getByRole("separator", { name: "Resize documents" });
  await divider.press("Home");
  await expect(divider).toHaveAttribute("aria-valuenow", "180");
  await expect(divider).toHaveAttribute("aria-valuemax", "180");
  await expect(host.locator('[data-pane="navigation"]')).toHaveCSS(
    "width",
    "180px",
  );
  await expect(host.locator('[data-pane="primary"]')).toHaveCSS(
    "width",
    "480px",
  );
  await expect(host.locator('[data-pane="secondary"]')).toHaveCSS(
    "width",
    "280px",
  );
  await panes.evaluate((element) => {
    element.style.removeProperty("width");
  });
  await expect(divider).toHaveAttribute("aria-valuemax", "420");
  await divider.press("ArrowRight");
  await expect(divider).toHaveAttribute("aria-valuenow", "190");
  await page.reload();
  await expect(divider).toHaveAttribute("aria-valuenow", "190");
  await divider.dblclick();
  await expect(divider).toHaveAttribute("aria-valuenow", "240");
  const tab = host.getByRole("tab", { name: "City walk guide" });
  await tab.focus();
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(
    host.getByRole("button", { name: "Review pane", exact: true }),
  ).toBeFocused();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(divider).toHaveAttribute("aria-valuenow", "240");
});

test("@browser document tabs, unsaved edits, modal cancellation and filter recovery", async ({
  page,
}) => {
  const host = await review(page);
  const first = host.getByRole("tab", { name: "City walk guide" });
  const next = host.getByRole("tab", { name: "Route notes" });
  await first.press("ArrowRight");
  await expect(next).toBeFocused();
  await expect(next).toHaveAttribute("aria-selected", "true");
  await next.press("Home");
  await host.getByRole("button", { name: "Edit", exact: true }).click();
  const editor = host.locator(".cm-content");
  await editor.click();
  await page.keyboard.type("Draft");
  await expect(host.getByText("Unsaved", { exact: true })).toBeVisible();
  await host.getByRole("button", { name: "Close City walk guide" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(editor).toContainText("Draft");
  await host.getByRole("button", { name: "Save", exact: true }).click();
  await first.press("Delete");
  await expect(next).toBeFocused();
  const filter = host.getByRole("searchbox");
  await filter.fill("No results");
  await expect(host.getByText("No matching documents")).toBeVisible();
  await filter.clear();
  await host
    .getByRole("treeitem", { name: "City walk guide", exact: true })
    .click();
  await expect(host.locator("article")).toContainText("Draft");
});

test("@browser disabled tabs and local theme controls", async ({ page }) => {
  await page.goto("/example-document-tabs");
  const example = page.locator(".catalog-preview");
  const active = example.getByRole("tab", { name: "Overview" });
  await active.press("ArrowLeft");
  await expect(example.getByRole("tab", { name: "Tasks" })).toBeFocused();
  await expect(example.getByRole("tab", { name: "Settings" })).toBeDisabled();
  const host = await review(page, "/review-window");
  await expect(host.locator("[data-iquji-drag-region]")).toHaveCSS(
    "padding-inline-start",
    "72px",
  );
  const rootMode = await page.locator("html").getAttribute("data-theme");
  await host.getByRole("button", { name: "Preferences" }).click();
  await page.getByRole("button", { name: "Use dark theme" }).click();
  await expect(page.locator(".review-example")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  expect(await page.locator("html").getAttribute("data-theme")).toBe(rootMode);
});

for (const route of [
  "/review-full",
  "/review-window",
  "/review-page",
  "/zh/review-full",
  "/example-button",
  "/example-split-view",
  "/example-document-tabs",
]) {
  test(`@a11y ${route}`, async ({ page }) => {
    await page.goto(route);
    const selector = route.includes("review-")
      ? ".review-example"
      : ".catalog-preview";
    await expect(
      page.locator(selector).locator("button").first(),
    ).toBeVisible();
    const results = await new AxeBuilder({ page })
      .include(selector)
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target, failureSummary }) => ({
          target,
          failureSummary,
        })),
      })),
    ).toEqual([]);
  });
}

test("@browser search shortcut respects text input, IME and active commands", async ({
  page,
}) => {
  const host = await review(page);
  const dialog = page.getByRole("dialog");
  const search = host.getByRole("button", { name: "Search documents" });
  await host.getByRole("searchbox").press("Control+k");
  await expect(dialog).toBeHidden();
  await search.dispatchEvent("keydown", {
    key: "k",
    ctrlKey: true,
    isComposing: true,
  });
  await expect(dialog).toBeHidden();
  await search.press("Control+k");
  await expect(dialog).toBeVisible();
  const field = dialog.locator("input");
  await field.fill("Library hours");
  await field.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(host.locator("article h2")).toHaveText("Library hours");
  await expect(
    host.getByRole("tab", { name: "Library hours" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("@browser dragging resizes the review pane and respects its minimum", async ({
  page,
}) => {
  const host = await review(page);
  const divider = host.getByRole("separator", { name: "Resize review pane" });
  const side = host.locator('[data-pane="secondary"]');
  const box = await divider.boundingBox();
  if (!box) throw new Error("Expected the secondary pane divider");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 4 });
  await expect(side).toHaveCSS("width", "380px");
  await page.mouse.move(x + 180, y, { steps: 4 });
  await page.mouse.up();
  await expect(side).toHaveCSS("width", "280px");
  await expect(divider).toHaveAttribute("aria-valuenow", "280");
  await divider.press("End");
  await expect(side).toHaveCSS("width", "640px");
  await host.getByRole("button", { name: "Focus review pane" }).click();
  await expect(host.locator('[data-pane="primary"]')).toBeHidden();
  await host.getByRole("button", { name: "Restore layout" }).click();
  await expect(side).toHaveCSS("width", "640px");
});

test("@browser long labels keep tab actions reachable", async ({ page }) => {
  const host = await review(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await host.getByRole("button", { name: "Review pane", exact: true }).click();
  const labels = host.locator(".iquji-document-tab__label");
  await labels.evaluateAll((items) =>
    items.forEach((item) => {
      item.textContent =
        "Long document title with narrow-screen instructions and notes · 长篇文档标题和窄屏布局的使用说明";
    }),
  );
  const header = host.locator(".iquji-document-tabs__header");
  expect(
    await header.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  for (const control of await header.locator("button:not([role=tab])").all()) {
    await expect(control).toBeInViewport({ ratio: 1 });
    await control.click({ trial: true });
  }
});
