import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

async function openSearch(page: Page) {
  await page.keyboard.press("Control+k");
  const dialog = page.getByRole("dialog", { name: /Search docs|搜索文档/ });
  const field = dialog.getByRole("combobox");
  await expect(field).toBeFocused();
  return { dialog, field };
}

for (const [name, route] of [
  ["home", "/"],
  ["button", "/example-button"],
  ["tree", "/zh/example-tree"],
  ["search", "/zh/example-button"],
]) {
  test(`@a11y docs full page with ${name}`, async ({ page }) => {
    await page.goto(route);
    if (route !== "/")
      await expect(page.locator(".catalog-preview > *").first()).toBeVisible();
    if (name === "search") {
      const { field, dialog } = await openSearch(page);
      await field.fill("tree");
      await expect(dialog.getByRole("option").first()).toBeVisible();
    }
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      result.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target, failureSummary }) => ({
          target,
          failureSummary,
        })),
      })),
    ).toEqual([]);
  });
}

for (const [width, path] of [
  [1440, "/example-button"],
  [390, "/zh/example-button"],
] as const) {
  test(`@browser ${width}px 保存提示换行和内容变化时操作保持原位`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path);
    const example = page.locator(".catalog-preview");
    const save = example.getByRole("button", { name: /Save changes|保存更改/ });
    const edit = example.getByRole("button", { name: /Edit again|重新编辑/ });
    const feedback = example.getByRole("status");
    await expect(save).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const bounds = () => Promise.all([save.boundingBox(), edit.boundingBox()]);
    const initial = await bounds();
    expect(initial).not.toContain(null);
    await save.click();
    await expect(feedback).toHaveText(/Saving|正在保存/);
    expect(await bounds()).toEqual(initial);
    await expect(feedback).toHaveText(/Saved\.|已保存/);
    expect(await bounds()).toEqual(initial);
    await edit.click();
    await expect(save).toBeEnabled();
    expect(await bounds()).toEqual(initial);
  });
}

test("@browser docs main sections and sidebar groups retain navigation state", async ({
  page,
}) => {
  await page.goto("/example-button");
  const main = page.getByRole("navigation", { name: "Main", exact: true });
  const sidebar = page.getByRole("navigation", { name: "Section navigation" });
  const sections = [
    ["Get started", "/start"],
    ["Examples", "/patterns"],
    ["Styles", "/consumer"],
    ["Reference", "/reference"],
    ["Components", "/components"],
  ];
  await expect(main.getByRole("link")).toHaveCount(sections.length);
  for (const [name, href] of sections) {
    const link = main.getByRole("link", { name, exact: true });
    await link.click();
    await expect(page).toHaveURL(href);
    await expect(link).toHaveAttribute("aria-current", "true");
    await expect(main.locator("[aria-current]")).toHaveCount(1);
    await expect(sidebar.locator('[aria-current="page"]')).toHaveAttribute(
      "href",
      href,
    );
  }
  const actions = sidebar.getByRole("button", { name: "Actions" });
  const forms = sidebar.getByRole("button", { name: "Forms" });
  await expect(actions).toHaveAttribute("aria-expanded", "true");
  await actions.click();
  await forms.click();
  await sidebar.getByRole("link", { name: "Text input", exact: true }).click();
  await expect(page).toHaveURL("/example-input");
  await page.reload();
  await expect(actions).toHaveAttribute("aria-expanded", "false");
  await expect(forms).toHaveAttribute("aria-expanded", "true");
  await expect(sidebar.locator('[aria-current="page"]')).toHaveText(
    "Text input",
  );
  await page.goto("/example-button");
  await expect(actions).toHaveAttribute("aria-expanded", "true");
  await expect(forms).toHaveAttribute("aria-expanded", "true");
});

test("@browser docs keyboard search ranks API, Chinese, English and package names", async ({
  page,
}) => {
  await page.goto("/example-button");
  await expect(page.locator(".catalog-preview button").first()).toBeVisible();
  for (const [query, label, path] of [
    ["IqujiTreeTable", "Tree table", "/example-tree-table"],
    ["目录树", "Directory tree", "/example-tree"],
    [
      "Theme and display density",
      "Theme and display density",
      "/example-theme-preferences",
    ],
    ["@iquji-community/web-query", "Query", "/query"],
  ]) {
    const { dialog, field } = await openSearch(page);
    await expect(field).toHaveValue("");
    await field.fill(query);
    await expect(
      dialog.getByRole("option", { selected: true }).locator("strong"),
    ).toHaveText(label);
    await field.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("main")).toBeVisible();
  }
});

test("@browser docs search handles no matches and moves the active option with arrows", async ({
  page,
}) => {
  await page.goto("/zh/example-button");
  await expect(page.locator(".catalog-preview button").first()).toBeVisible();
  const { field, dialog } = await openSearch(page);
  await field.fill("unmatched-docs-phrase");
  await expect(dialog.getByRole("status")).toContainText("没有找到结果");
  await expect(field).not.toHaveAttribute("aria-activedescendant");
  await field.fill("Tree");
  const options = dialog.getByRole("option");
  await expect(options.nth(1)).toBeVisible();
  for (const [key, index] of [
    ["ArrowDown", 1],
    ["ArrowUp", 0],
    ["ArrowDown", 1],
  ] as const) {
    await field.press(key);
    const current = options.nth(index);
    await expect(current).toHaveAttribute("aria-selected", "true");
    await expect(field).toHaveAttribute(
      "aria-activedescendant",
      await current.evaluate((element) => element.id),
    );
    await expect(field).toBeFocused();
  }
  const chosen = await options.nth(1).locator("strong").innerText();
  await field.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("main").locator("h1")).toContainText(chosen);
  await expect(page).toHaveURL(/\/zh\//);
});

test("@browser docs mobile navigation closes on Escape and link selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh/example-button");
  await expect(page.locator(".catalog-preview button").first()).toBeVisible();
  const trigger = page.getByRole("button", { name: "打开目录" });
  const drawer = page.getByRole("dialog", { name: "文档目录" });
  await trigger.press("Enter");
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await drawer.getByRole("button", { name: "树与表格" }).click();
  await drawer.getByRole("link", { name: "目录树", exact: true }).click();
  await expect(page).toHaveURL("/zh/example-tree");
  await expect(drawer).toBeHidden();
  await trigger.click();
  await drawer.getByRole("link", { name: "开发参考", exact: true }).click();
  await expect(page).toHaveURL("/zh/reference");
  await expect(drawer).toBeHidden();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("@browser docs language switch keeps shared anchors and legacy targets", async ({
  page,
}) => {
  await page.goto("/example-button#api");
  for (const [language, path, oldAnchor] of [
    ["简体中文", "/zh/example-button#api", "使用与验证"],
    ["English", "/example-button#api", "usage-and-testing"],
  ]) {
    const link = page
      .getByRole("banner")
      .getByRole("link", { name: language, exact: true });
    await expect(link).toHaveAttribute("href", path);
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(page.locator("#api")).toBeInViewport();
    await expect(page.locator("#example-button")).toHaveCount(1);
    await expect(page.locator(`[id="${oldAnchor}"]`)).toHaveCount(1);
  }
});

test("@browser docs version menu closes with Escape and opens a bilingual archive", async ({
  page,
}) => {
  await page.goto("/example-button");
  await expect(page.locator(".catalog-preview button").first()).toBeVisible();
  const versions = page.getByRole("banner").locator("summary");
  const version = (await versions.innerText()).trim();
  expect(version).toMatch(/^v\d+\.\d+\.\d+$/);
  const link = page.getByRole("link", { name: "Versions and guides" });
  await versions.press("Enter");
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(versions).toBeFocused();
  await versions.click();
  await link.click();
  await expect(page).toHaveURL(`/versions/${version}/index.html`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(version);
  await page.getByRole("link", { name: "简体中文" }).click();
  await expect(page).toHaveURL(`/versions/${version}/zh.html`);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(version);
  await expect(page.getByRole("link", { name: "当前文档" })).toHaveAttribute(
    "href",
    "/zh/",
  );
});

test("@browser docs copies the full AST-generated TSX of the active example", async ({
  browserName,
  page,
  context,
}) => {
  test.skip(
    browserName !== "chromium",
    "Clipboard permissions require Chromium",
  );
  await page.goto("/example-button");
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(page.url()).origin,
  });
  const example = page.locator('[data-example="button"]');
  await expect(
    example.getByRole("button", { name: "Save changes" }),
  ).toBeVisible();
  // Read the example block emitted by the AST extractor, before syntax highlighting.
  const article = readFileSync(
    "preview/.cache/docs/en/example-button.mdx",
    "utf8",
  );
  const source = article.match(
    /<Example [^>]+>\s*`{4}tsx\n([\s\S]+?)\n`{4}/,
  )?.[1];
  expect(source).toContain("export default function ButtonExample()");
  await example.getByRole("button", { name: "Copy code", exact: true }).click();
  await expect(
    example.getByRole("button", { name: "Copied", exact: true }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.trimEnd()).toBe(source);
  await example.getByText("View code", { exact: true }).click();
  const displayed = example.locator(".guide-example__source pre code");
  await expect(displayed).toBeVisible();
  expect(await displayed.textContent()).toBe(copied);
});

test("@browser docs Escape restores embedded example and page navigation after full screen", async ({
  page,
}) => {
  await page.goto("/example-button");
  const example = page.locator('[data-example="button"]');
  await expect(
    example.getByRole("button", { name: "Save changes" }),
  ).toBeVisible();
  const expand = example.getByRole("button", {
    name: "Full screen",
    exact: true,
  });
  const header = page.getByRole("banner");
  await expand.press("Enter");
  await expect(
    example.getByRole("button", { name: "Exit full screen" }),
  ).toBeFocused();
  await expect
    .poll(() => header.evaluate((el) => !!el.closest("[inert]")))
    .toBe(true);
  const bounds = await example.boundingBox();
  expect(bounds).toEqual({ x: 0, y: 0, ...page.viewportSize() });
  await page.keyboard.press("Escape");
  await expect(expand).toBeFocused();
  await expect(header).toBeVisible();
  expect(await header.evaluate((el) => el.closest("[inert]"))).toBeNull();
  expect(
    await example.evaluate((el) => el.clientWidth < window.innerWidth),
  ).toBe(true);
});
