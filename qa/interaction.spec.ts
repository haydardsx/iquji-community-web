import { createRequire } from "node:module";
import { expect, test } from "@playwright/test";

// 视觉容器仅挂载构建后的站点，收集测试时无需加载组件包或 React。
async function serverRendering() {
  const requireComponent = createRequire(
    new URL("../component/package.json", import.meta.url),
  );
  return {
    createElement: requireComponent("react").createElement,
    renderToStaticMarkup:
      requireComponent("react-dom/server").renderToStaticMarkup,
    components: await import("../component/dist/index.js"),
  };
}

test("@browser 按钮等待时保留布局和名称，完成后提供恢复操作", async ({
  page,
}) => {
  await page.goto("/example-button");
  const example = page.locator(".catalog-preview");
  const save = example.getByRole("button", { name: "Save changes" });
  const edit = example.getByRole("button", { name: "Edit again" });
  await expect(save).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const size = await save.boundingBox();
  expect(size).not.toBeNull();
  await save.click();
  await expect(save).toHaveAttribute("aria-busy", "true");
  await expect(save).toBeDisabled();
  await expect(example.getByRole("status")).toHaveText("Saving");
  expect(await save.boundingBox()).toEqual(size);
  await expect(example.getByRole("status")).toContainText("Saved.");
  expect(await save.boundingBox()).toEqual(size);
  await edit.click();
  await expect(save).toBeEnabled();
  expect(await save.boundingBox()).toEqual(size);
});

test("@browser 混排文字和计数在等待时只显示加载环，按钮与链接保留名称", async ({
  page,
}) => {
  const { createElement, renderToStaticMarkup, components } =
    await serverRendering();
  const { IqujiButton, IqujiButtonLink } = components;
  const controls = [IqujiButton, IqujiButtonLink].map((component) =>
    renderToStaticMarkup(
      createElement(
        component,
        { loading: true },
        "保存",
        createElement("span", null, "3"),
      ),
    ),
  );
  await page.goto("/example-button");
  const example = page.locator(".catalog-preview");
  await example.locator(".iquji-button").first().waitFor();
  await example.evaluate((node, html) => {
    node.insertAdjacentHTML("beforeend", html);
  }, controls.join(""));
  for (const forcedColors of ["none", "active"] as const) {
    await page.emulateMedia({ forcedColors, reducedMotion: "reduce" });
    for (const role of ["button", "link"] as const) {
      const action = example.getByRole(role, { name: /保存\s*3/ });
      await expect(action).toHaveCSS("color", "rgba(0, 0, 0, 0)");
      await expect(action.locator("span").first()).toHaveCSS("opacity", "0");
      const spinner = action.locator(".iquji-button__spinner");
      await expect(spinner).toBeVisible();
      await expect(spinner).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
      await expect(spinner).not.toHaveCSS(
        "border-left-color",
        "rgba(0, 0, 0, 0)",
      );
    }
  }
});

test("@browser 强制颜色下悬停不覆盖选中标记和系统配色", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  for (const role of ["checkbox", "radio", "switch"] as const) {
    await page.goto(`/example-${role}`);
    const control = page
      .locator(".catalog-preview .iquji-choice__control")
      .first();
    await control.hover();
    const colors = await control.evaluate((node, role) => {
      const reference = document.createElement("span");
      reference.style.cssText =
        "forced-color-adjust:none;background:Highlight;color:HighlightText";
      node.append(reference);
      const system = getComputedStyle(reference);
      const mark = getComputedStyle(node, "::after");
      const result = {
        expected: [system.backgroundColor, system.color],
        actual: [
          getComputedStyle(node).backgroundColor,
          role === "checkbox" ? mark.borderRightColor : mark.backgroundColor,
        ],
      };
      reference.remove();
      return result;
    }, role);
    expect(colors.actual).toEqual(colors.expected);
    expect(colors.actual[0]).not.toBe(colors.actual[1]);
  }
});

test("@browser 窄屏提示可移入，按 Escape 后保留操作焦点与说明", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/example-tooltip");
  const example = page.locator(".catalog-preview");
  const trigger = example.getByRole("button", { name: "Refresh" });
  const tip = example.getByRole("tooltip");
  await expect(trigger).toHaveAccessibleDescription("Refresh current data");
  await trigger.hover();
  await expect(tip).toBeVisible();
  await expect(tip).toBeInViewport({ ratio: 1 });
  await tip.hover();
  await expect(tip).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tip).toBeHidden();
  await trigger.focus();
  await expect(tip).toHaveText("Refresh current data");
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAccessibleDescription("Refresh current data");
});

test("@browser 表单错误与控件关联，纠正后保留输入并撤销提示", async ({
  page,
}) => {
  await page.goto("/example-field");
  const example = page.locator(".catalog-preview");
  const email = example.getByRole("textbox", { name: "Backup email" });
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription(
    "Enter a valid email address.",
  );
  await email.fill("reader@example.com");
  await expect(email).not.toHaveAttribute("aria-invalid", "true");
  await expect(email).toHaveAccessibleDescription("");
  await expect(email).toHaveValue("reader@example.com");
  await email.fill("reader@");
  await expect(example.getByRole("alert")).toHaveText(
    "Enter a valid email address.",
  );
  await expect(email).toBeFocused();
});

test("@browser 复选框和开关只读一次说明，支持空格切换", async ({ page }) => {
  for (const [role, name, description] of [
    [
      "checkbox",
      "Show captions",
      "Show illustration captions at the bottom of the page.",
    ],
    [
      "switch",
      "Receive update notifications",
      "Get notified when a new version is available.",
    ],
  ] as const) {
    await page.goto(`/example-${role}`);
    const choice = page
      .locator(".catalog-preview")
      .getByRole(role, { name, exact: true });
    await expect(choice).toHaveAccessibleDescription(description);
    const checked = await choice.isChecked();
    await choice.press("Space");
    await expect(choice).toBeChecked({ checked: !checked });
  }
});

test("@browser 服务端渲染的表单名称和同名提示不会重复进入说明", async ({
  page,
}) => {
  const { createElement, renderToStaticMarkup, components } =
    await serverRendering();
  const { IqujiCheckbox, IqujiTooltip } = components;
  const markup = renderToStaticMarkup(
    createElement(
      "main",
      null,
      createElement(IqujiCheckbox, {
        "aria-labelledby": undefined,
        label: "接收提醒",
        description: "有新消息时通知我",
      }),
      createElement("span", { id: "help" }, "返回工作区"),
      createElement(
        IqujiTooltip,
        { content: "首页" },
        createElement("button", {
          "aria-label": "首页",
          "aria-describedby": "help",
        }),
      ),
    ),
  );
  await page.setContent(markup);
  await expect(
    page.getByRole("checkbox", { name: "接收提醒", exact: true }),
  ).toHaveAccessibleDescription("有新消息时通知我");
  await expect(
    page.getByRole("button", { name: "首页", exact: true }),
  ).toHaveAccessibleDescription("返回工作区");
});

test("@browser 选项焦点独立于选中态，Escape 取消，Enter 确认", async ({
  page,
}) => {
  await page.goto("/example-select");
  const example = page.locator(".catalog-preview");
  const trigger = example.getByRole("combobox", { name: "Default role" });
  const current = example.getByRole("option", { name: "Design" });
  await trigger.press("Enter");
  await expect(current).toBeFocused();
  const disabled = example.getByRole("option", { name: "Guest" });
  await expect(disabled).toBeDisabled();
  const next = example.getByRole("option", { name: "Engineering" });
  await page.keyboard.press("End");
  await expect(disabled).toBeFocused();
  await expect(disabled).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(disabled).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("ArrowUp");
  await expect(next).toBeFocused();
  await expect(next).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveText("Design");
  await trigger.press("Enter");
  await expect(current).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(next).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveText("Engineering");
});

test("@browser 水平页签按视觉方向移动，Home 和 End 保持文档顺序", async ({
  page,
}) => {
  await page.goto("/example-tabs");
  const tabs = page.locator(".catalog-preview").getByRole("tablist").first();
  const first = tabs.getByRole("tab", { name: "Overview" });
  const middle = tabs.getByRole("tab", { name: "Activity" });
  const last = tabs.getByRole("tab", { name: "Members" });
  await first.press("ArrowRight");
  await expect(middle).toBeFocused();
  await tabs.evaluate((element) => element.setAttribute("dir", "rtl"));
  await middle.press("ArrowRight");
  await expect(first).toBeFocused();
  await first.press("ArrowRight");
  await expect(last).toHaveAttribute("aria-selected", "true");
  await last.press("Home");
  await expect(first).toBeFocused();
  await first.press("End");
  await expect(last).toBeFocused();
});

test("@browser 键盘保存结束后焦点移至重新编辑，离开示例后不抢焦点", async ({
  page,
}) => {
  await page.goto("/example-button");
  const example = page.locator(".catalog-preview");
  const save = example.getByRole("button", { name: "Save changes" });
  const edit = example.getByRole("button", { name: "Edit again" });
  await save.press("Space");
  await expect(edit).toBeFocused();
  await edit.press("Enter");
  await save.press("Enter");
  await expect(save).toHaveAttribute("aria-busy", "true");
  const appearance = page.locator(".web-style-button");
  await appearance.focus();
  await expect(example.getByRole("status")).toContainText("Saved.");
  await expect(appearance).toBeFocused();
});
