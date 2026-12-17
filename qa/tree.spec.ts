import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("@browser tree preserves expanded folders across searches and restores focus", async ({
  page,
}) => {
  await page.goto("/example-tree");
  const example = page.locator(".catalog-preview");
  const first = example.getByRole("treeitem", {
    name: "City walks",
    exact: true,
  });
  const leaf = example.getByRole("treeitem", { name: "City walk guide" });
  await leaf.press("ArrowLeft");
  await expect(first).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(leaf).toHaveCount(0);
  const input = example.getByRole("searchbox");
  await input.fill("GUIDE");
  await expect(leaf).toBeVisible();
  await expect(example.getByRole("treeitem")).toHaveCount(2);
  await input.clear();
  await expect(leaf).toHaveCount(0);
  await first.press("ArrowRight");
  await first.press("ArrowRight");
  await expect(leaf).toBeFocused();
  await leaf.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(
    example.getByRole("treeitem", { name: "Route notes" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("@browser tree list and grid keep selection, search and actions when switching view", async ({
  page,
}) => {
  await page.goto("/example-tree-list");
  const example = page.locator(".catalog-preview");
  const row = example.getByRole("treeitem", { name: /Route notes/ });
  await row.press("Space");
  await expect(row).toHaveAttribute("aria-checked", "true");
  await row.getByRole("button", { name: "Publish Route notes" }).press("Enter");
  await expect(row).toHaveAttribute("aria-checked", "true");
  await expect(row).toContainText("Published");
  await example.getByRole("searchbox").fill("route");
  await example.getByRole("button", { name: "Table" }).click();
  await expect(example.getByRole("searchbox")).toHaveValue("route");
  const grid = example.getByRole("treegrid");
  const current = grid.getByRole("row", { name: /Route notes/ });
  await expect(current).toHaveAttribute("aria-selected", "true");
  await expect(current).toContainText("Published");
  await expect(grid.locator("tbody tr")).toHaveCount(2);
  await current.press("ArrowRight");
  await expect(current.getByRole("gridcell").first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(current.getByRole("gridcell").nth(1)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(current).toBeFocused();
  await example.getByRole("searchbox").clear();
  await grid.getByRole("button", { name: "Updated" }).click();
  const rows = await grid.locator("tbody tr td:first-child").allTextContents();
  expect(rows).toEqual([
    "Visiting hours",
    "Library hours",
    "Museum bookings",
    "City walks",
    "Route notes",
    "City walk guide",
  ]);
});

for (const id of ["tree", "tree-list", "tree-table"]) {
  test(`@a11y ${id} is keyboard accessible and fits a phone width`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/zh/example-" + id);
    await expect(
      page.locator(".catalog-preview").getByRole("searchbox"),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const result = await new AxeBuilder({ page })
      .include(".catalog-preview")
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
