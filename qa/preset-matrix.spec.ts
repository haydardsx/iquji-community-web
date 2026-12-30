import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const examples = readdirSync("preview/doc_build")
  .filter((file) => /^example-.*\.html$/.test(file))
  .sort();

type Mode = "light" | "dark";
type Tokens = Record<string, string>;
type Catalog = Record<Mode, Tokens> & {
  presets: Record<string, Record<Mode, Tokens>>;
};

if (examples.length === 0)
  throw new Error("Build the component examples first.");

for (const [width, height] of [
  [1440, 900],
  [390, 844],
] as const) {
  test.describe(`@matrix component appearance at ${width}px`, () => {
    test.describe.configure({ mode: "parallel" });
    test.use({ viewport: { width, height } });
    for (const file of examples) {
      const route = `/${file.slice(0, -5)}`;
      test(route, async ({ page, browserName }) => {
        test.skip(
          browserName !== "chromium",
          "The preset matrix uses Chromium",
        );
        const tokens: Catalog = JSON.parse(
          readFileSync("theme/dist/tokens.json", "utf8"),
        );
        const presets = Object.keys(tokens.presets);
        expect(presets).toHaveLength(16);
        const cases = (["light", "dark"] as const).flatMap((mode) =>
          presets.map((preset) => {
            const theme = {
              ...tokens.light,
              ...tokens[mode],
              ...tokens.presets[preset][mode],
            };
            return {
              mode,
              preset,
              expected: Object.fromEntries(
                [
                  "color-accent",
                  "color-action-primary",
                  "color-focus",
                  "color-disabled-text",
                  "color-critical-text",
                  "color-text",
                  "color-surface",
                  "radius-md",
                  "icon-sm",
                  "border-width",
                ].map((token) => {
                  const name = `--iquji-${token}`;
                  return [name, theme[name]];
                }),
              ),
            };
          }),
        );
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        page.on("console", (message) => {
          if (message.type() === "error") errors.push(message.text());
        });
        const response = await page.goto(route);
        expect(response?.status()).toBe(200);
        const host = page.locator(".guide-example__preview .catalog-preview");
        await expect(host.locator(":scope > *").first()).toBeAttached();
        await page.locator(".web-style-button").click();
        await expect(page.locator("#web-appearance")).toBeVisible();
        await expect(
          page.locator("#web-appearance [data-preset-id]"),
        ).toHaveCount(presets.length);

        // 每条路由只加载一次，保留原示例和宿主，逐次操作外观面板。
        const issues = await host.evaluate(async (scope, cases) => {
          const root = document.documentElement;
          const button = (selector: string) => {
            const control = document.querySelector<HTMLButtonElement>(selector);
            if (!control || control.disabled)
              throw new Error(
                `Missing or disabled appearance control ${selector}`,
              );
            return control;
          };
          const visible = (node: Element) => {
            const box = node.getBoundingClientRect();
            return (
              box.width > 0 &&
              box.height > 0 &&
              node.checkVisibility({
                opacityProperty: true,
                visibilityProperty: true,
              })
            );
          };
          const controls = () =>
            [
              ...scope.querySelectorAll<HTMLElement>(
                "button, a[href], input, select, textarea, [tabindex]",
              ),
            ].filter(
              (el) =>
                el.tabIndex >= 0 &&
                !el.matches(":disabled, [aria-disabled=true]") &&
                !el.closest("[inert]") &&
                visible(el) &&
                getComputedStyle(el).pointerEvents !== "none",
            );
          await document.fonts.ready;
          const initialControls = controls().length;
          const swatch = document.createElement("span").style;
          const normalize = (value: string) => {
            // CSS 压缩可将完整色值改写为等价的短写。
            if (!CSS.supports("color", value)) return value;
            swatch.color = value;
            return swatch.color;
          };
          const issues: string[] = [];
          for (const { mode, preset, expected } of cases) {
            const check = (ok: boolean, message: string) => {
              if (!ok) issues.push(`${mode} ${preset} ${message}`);
            };
            const modeButton = button(`#web-modes button[data-mode="${mode}"]`);
            if (modeButton.getAttribute("aria-pressed") !== "true") {
              button(".mode-options").click();
              check(visible(modeButton), "明暗模式菜单未展开");
              modeButton.click();
              check(!visible(modeButton), "选择后明暗模式菜单未收起");
              button(".web-style-button").click();
            }
            const presetButton = button(
              `#web-appearance button[data-preset-id="${preset}"]`,
            );
            check(visible(presetButton), "风格面板未展开");
            presetButton.click();

            // 主题宿主可能晚于导航提交，以宿主和页面同时就绪为准。
            const deadline = performance.now() + 2000;
            do {
              await new Promise(requestAnimationFrame);
            } while (
              performance.now() < deadline &&
              (scope.dataset.theme !== mode ||
                scope.dataset.preset !== preset ||
                root.dataset.theme !== mode ||
                root.dataset.preset !== preset)
            );
            check(
              root.dataset.theme === mode &&
                root.dataset.preset === preset &&
                scope.dataset.theme === mode &&
                scope.dataset.preset === preset &&
                modeButton.getAttribute("aria-pressed") === "true" &&
                presetButton.getAttribute("aria-pressed") === "true",
              "theme mismatch",
            );
            check(
              scope.isConnected &&
                scope.hasAttribute("data-iquji-theme-scope") &&
                visible(scope) &&
                [...scope.children].some(visible),
              "missing content",
            );
            const styles = getComputedStyle(scope);
            for (const [name, value] of Object.entries(expected)) {
              const actual = styles.getPropertyValue(name).trim();
              check(
                Boolean(actual) && normalize(actual) === normalize(value),
                `${name} expected ${value}, got ${actual}`,
              );
            }
            check(styles.color !== styles.backgroundColor, "invisible text");
            check(root.scrollWidth <= root.clientWidth + 1, "page overflow");
            check(
              scope.scrollWidth <= scope.clientWidth + 1,
              `preview overflow by ${scope.scrollWidth - scope.clientWidth}px`,
            );
            check(controls().length >= initialControls, "lost usable controls");
          }
          return issues;
        }, cases);
        expect([...errors, ...issues], route).toEqual([]);
      });
    }
  });
}
