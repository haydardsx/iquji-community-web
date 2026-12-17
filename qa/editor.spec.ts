import { expect, test } from "@playwright/test";

test("@browser editor headings do not remount the example or reset drafts", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/zh/example-editor-presets");
  const example = page.locator(".catalog-preview");
  const code = example.locator(".cm-content");
  const rich = example.locator(".ProseMirror");
  const editor = example.locator(".iquji-editor").first();
  await expect(rich.locator("h2")).toBeVisible();
  await expect(editor).toHaveCSS("border-top-style", "solid");
  const gutters = example.locator(".cm-gutters");
  await expect(gutters).toBeVisible();
  const area = await example.locator(".cm-editor").boundingBox();
  const gutter = await gutters.boundingBox();
  expect(gutter?.height).toBeGreaterThanOrEqual((area?.height ?? 0) - 1);
  await code.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.keyboard.type("## Extra stop");
  await example.getByRole("button", { name: "预览", exact: true }).click();
  await expect(
    example.getByRole("heading", { name: "Extra stop" }),
  ).toBeVisible();
  await example.getByRole("button", { name: "编辑", exact: true }).click();
  await expect(code).toContainText("Extra stop");

  const format = example.getByRole("combobox", { name: "文档格式" });
  await format.click();
  await page.getByRole("option", { name: "JSON" }).click();
  await expect(code).toContainText('"ready"');
  await format.click();
  await page.getByRole("option", { name: "Markdown" }).click();
  await expect(code).toContainText("Extra stop");
  await rich.click();
  await page.keyboard.type("Draft");
  await expect(rich).toContainText("Draft");
  expect(errors).toEqual([]);
});
