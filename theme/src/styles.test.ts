import { afterEach, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const device = (
  window as unknown as {
    happyDOM: { settings: { device: { prefersReducedMotion: string } } };
  }
).happyDOM.settings.device;
const originalMotion = device.prefersReducedMotion;
const styles: HTMLStyleElement[] = [];

afterEach(() => {
  for (const style of styles.splice(0)) style.remove();
  device.prefersReducedMotion = originalMotion;
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.density;
  document.body.replaceChildren();
});

async function applyStyles(specifier: string) {
  const result = await Bun.build({
    entrypoints: [fileURLToPath(import.meta.resolve(specifier))],
    target: "browser",
  });
  if (!result.success || !result.outputs[0])
    throw new AggregateError(result.logs, "样式出口构建失败");
  const style = document.createElement("style");
  style.textContent = await result.outputs[0].text();
  document.head.append(style);
  styles.push(style);
}

function luminance(value: string) {
  const color = value.trim();
  let channels: number[] = [];
  if (color.startsWith("#")) {
    const hex = color.slice(1);
    const normalized =
      hex.length === 3
        ? hex
            .split("")
            .map((channel) => channel + channel)
            .join("")
        : hex;
    if (!/^[\da-f]{6}$/i.test(normalized))
      throw new Error(`主题必须提供正式色值：${value}`);
    channels = (normalized.match(/.{2}/g) ?? []).map(
      (channel) => Number.parseInt(channel, 16) / 255,
    );
  } else {
    const rgb = color.match(
      /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+[\d.]+)?\s*\)$/i,
    );
    if (!rgb) throw new Error(`主题必须提供正式色值：${value}`);
    channels = rgb.slice(1, 4).map((channel) => Number(channel) / 255);
  }
  const [red = 0, green = 0, blue = 0] = channels.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

function contrast(front: string, back: string) {
  const first = luminance(front);
  const second = luminance(back);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

async function readThemeTokens(theme: "light" | "dark") {
  await applyStyles("@iquji-community/web-theme/tokens.css");
  document.documentElement.dataset.theme = theme;
  const computed = getComputedStyle(document.documentElement);
  return (name: string) => computed.getPropertyValue(name).trim();
}

test("主题公开令牌组完整，覆盖颜色、排印、空间、形状、效果和语义层级", async () => {
  const token = await readThemeTokens("light");
  for (const name of [
    "--iquji-color-accent",
    "--iquji-color-action-primary",
    "--iquji-color-action-danger",
    "--iquji-color-info-fill",
    "--iquji-color-positive-fill",
    "--iquji-color-warning-fill",
    "--iquji-color-critical-fill",
    "--iquji-color-selection",
    "--iquji-color-highlight-yellow",
    "--iquji-color-terminal-bg",
    "--iquji-font-sans",
    "--iquji-font-mono",
    "--iquji-radius-xs",
    "--iquji-radius-control",
    "--iquji-radius-pill",
    "--iquji-space-1-5",
    "--iquji-space-4",
    "--iquji-font-size-body-md",
    "--iquji-font-size-display-2xl",
    "--iquji-line-height-display-2xl",
    "--iquji-font-weight-semibold",
    "--iquji-density-space-4",
    "--iquji-density-space-control-inline",
    "--iquji-density-space-group",
    "--iquji-density-space-section",
    "--iquji-density-table-row-min-height",
    "--iquji-density-navigation-row-height",
    "--iquji-density-control-height",
    "--iquji-shadow-control",
    "--iquji-blur-md",
    "--iquji-motion-overlay",
    "--iquji-focus-ring",
    "--iquji-z-popover",
    "--iquji-appearance-surface",
    "--iquji-appearance-surface-raised",
    "--iquji-appearance-border",
    "--iquji-surface-backdrop-filter",
  ]) {
    expect(token(name)).not.toBe("");
  }
  expect(token("--iquji-surface-backdrop-filter")).toBe("none");
});

test.each([
  ["compact", ".85", "36px"],
  ["standard", "1", "44px"],
  ["spacious", "1.2", "52px"],
] as const)("%s 密度为全局布局提供一致的缩放与控件尺寸", async (density, scale, height) => {
  await applyStyles("@iquji-community/web-theme/tokens.css");
  document.documentElement.dataset.theme = "light";
  document.documentElement.dataset.density = density;
  const computed = getComputedStyle(document.documentElement);
  expect(Number(computed.getPropertyValue("--iquji-density-scale"))).toBe(Number(scale));
  expect(computed.getPropertyValue("--iquji-density-control-height").trim()).toBe(height);
  expect(computed.getPropertyValue("--iquji-density-table-row-min-height").trim()).toBe(height);
  expect(computed.getPropertyValue("--iquji-density-navigation-row-height").trim()).toBe(height);
});

test.each(["light", "dark"] as const)(
  "%s 主题正文与辅助文字在各级背景上保持可读对比度",
  async (theme) => {
    const token = await readThemeTokens(theme);
    for (const text of ["--iquji-color-text", "--iquji-color-muted", "--iquji-color-subtle"]) {
      for (const surface of [
        "--iquji-color-surface",
        "--iquji-color-canvas",
        "--iquji-color-surface-muted",
        "--iquji-color-surface-hover",
      ]) {
        expect(contrast(token(text), token(surface))).toBeGreaterThanOrEqual(
          4.5,
        );
      }
    }
  },
);

test.each(["light", "dark"] as const)(
  "%s 主题状态色在对应底色上达到正文对比度",
  async (theme) => {
    const token = await readThemeTokens(theme);
    for (const tone of ["info", "positive", "warning", "critical"]) {
      expect(
        contrast(
          token(`--iquji-color-${tone}-text`),
          token(`--iquji-color-${tone}-fill`),
        ),
      ).toBeGreaterThanOrEqual(4.5);
    }
  },
);

test.each(["light", "dark"] as const)(
  "%s 主题强调色与操作按钮文字保持可读对比度",
  async (theme) => {
    const token = await readThemeTokens(theme);
    expect(
      contrast(
        token("--iquji-color-accent-contrast"),
        token("--iquji-color-accent"),
      ),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(
        token("--iquji-color-action-contrast"),
        token("--iquji-color-action-primary"),
      ),
    ).toBeGreaterThanOrEqual(4.5);
    expect(
      contrast(
        token("--iquji-color-accent-strong"),
        token("--iquji-color-accent-soft"),
      ),
    ).toBeGreaterThanOrEqual(4.5);
  },
);

test("显式深色主题与系统深色主题保持同一组令牌", () => {
  const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
  const block = (pattern: RegExp) => {
    const body = css.match(pattern)?.[1];
    if (!body) throw new Error("缺少深色主题块");
    return [
      ...new Set(
        [...body.matchAll(/(--iquji-[\w-]+)\s*:/g)].map((match) => match[1]),
      ),
    ].sort();
  };
  expect(
    block(/:root\[data-theme="dark"\]\s*\{([^}]*)\}/),
  ).toEqual(
    block(
      /@media \(prefers-color-scheme: dark\)\s*\{\s*:root:not\(\[data-theme\]\)\s*\{([^}]*)\}/,
    ),
  );
});

test.each([
  "no-preference",
  "reduce",
])("主题独立出口按 %s 提供通用动效时长", async (preference) => {
  device.prefersReducedMotion = preference;
  await applyStyles("@iquji-community/web-theme/tokens.css");
  const computed = getComputedStyle(document.documentElement);
  expect(computed.getPropertyValue("--iquji-color-canvas")).not.toBe("");
  const durations = ["control", "overlay", "route"].map((name) =>
    computed.getPropertyValue(`--iquji-motion-${name}`).trim(),
  );
  for (const duration of durations) {
    expect(Number.parseFloat(duration)).toBeGreaterThan(0);
    if (preference === "reduce")
      expect(Number.parseFloat(duration)).toBeLessThanOrEqual(0.01);
    else expect(Number.parseFloat(duration)).toBeGreaterThan(0.01);
  }
});
