import { afterEach, expect, test } from "bun:test";
import { fileURLToPath } from "node:url";

const device = (window as unknown as { happyDOM: { settings: { device: { prefersColorScheme: string } } } }).happyDOM.settings.device;
const originalScheme = device.prefersColorScheme;
const originalTheme = document.documentElement.dataset.theme;
const styles: HTMLStyleElement[] = [];
afterEach(() => {
  for (const style of styles.splice(0)) style.remove();
  device.prefersColorScheme = originalScheme;
  if (originalTheme === undefined) delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = originalTheme;
  document.body.replaceChildren();
});
async function applyStyles(specifier: string) {
  const result = await Bun.build({ entrypoints: [fileURLToPath(import.meta.resolve(specifier))], target: "browser" });
  if (!result.success || !result.outputs[0]) throw new AggregateError(result.logs, "样式出口构建失败");
  const style = document.createElement("style");
  style.textContent = await result.outputs[0].text();
  document.head.append(style);
  styles.push(style);
}

test.each([["light", "light"], ["dark", "light"], [undefined, "dark"], ["light", "dark"]])(
  "表单禁用背景跟随主题 %s / %s，操作按钮保留正式浅灰禁用语义",
  async (theme, system) => {
    device.prefersColorScheme = system!;
    if (theme === undefined) delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    await applyStyles("@iquji-community/web-theme/tokens.css");
    await applyStyles("@iquji-community/web-component/styles.css");
    const surface = document.createElement("div");
    surface.style.background = "var(--iquji-color-surface-muted)";
    const action = document.createElement("div");
    action.style.background = "var(--iquji-color-disabled-fill)";
    document.body.append(surface, action);
    for (const className of ["iquji-input", "iquji-textarea", "iquji-select", "iquji-date-picker"]) {
      const control = document.createElement(className === "iquji-textarea" ? "textarea" : "input");
      control.className = className;
      control.disabled = true;
      control.setAttribute("data-disabled", "");
      document.body.append(control);
      expect(control.disabled).toBe(true);
      expect(getComputedStyle(control).backgroundColor).toBe(getComputedStyle(surface).backgroundColor);
      expect(getComputedStyle(control).cursor).toBe("not-allowed");
    }
    const button = document.createElement("button");
    button.className = "iquji-button iquji-button--danger";
    button.disabled = true;
    document.body.append(button);
    expect(getComputedStyle(button).backgroundColor).toBe(getComputedStyle(action).backgroundColor);
    expect(button.disabled).toBe(true);
  },
);
