import { afterEach, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { IQUJI_TOKENS } from "./tokens.js";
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
  expect(Number(computed.getPropertyValue("--iquji-density-scale"))).toBe(
    Number(scale),
  );
  expect(
    computed.getPropertyValue("--iquji-density-control-height").trim(),
  ).toBe(height);
  expect(
    computed.getPropertyValue("--iquji-density-table-row-min-height").trim(),
  ).toBe(height);
  expect(
    computed.getPropertyValue("--iquji-density-navigation-row-height").trim(),
  ).toBe(height);
});

test.each([
  "light",
  "dark",
] as const)("%s 主题正文与辅助文字在各级背景上保持可读对比度", async (theme) => {
  const token = await readThemeTokens(theme);
  for (const text of [
    "--iquji-color-text",
    "--iquji-color-muted",
    "--iquji-color-subtle",
  ]) {
    for (const surface of [
      "--iquji-color-surface",
      "--iquji-color-canvas",
      "--iquji-color-surface-muted",
      "--iquji-color-surface-hover",
    ]) {
      expect(contrast(token(text), token(surface))).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test.each([
  "light",
  "dark",
] as const)("%s 主题状态色在对应底色上达到正文对比度", async (theme) => {
  const token = await readThemeTokens(theme);
  for (const tone of ["info", "positive", "warning", "critical"]) {
    expect(
      contrast(
        token(`--iquji-color-${tone}-text`),
        token(`--iquji-color-${tone}-fill`),
      ),
    ).toBeGreaterThanOrEqual(4.5);
  }
});

test.each([
  "light",
  "dark",
] as const)("%s 主题强调色与操作按钮文字保持可读对比度", async (theme) => {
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
});

test("system and explicit dark modes have the same generated values", () => {
  const css = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
  for (const selector of [
    ':root[data-theme="dark"]',
    ":root:not([data-theme])",
  ]) {
    const block = css.split(selector)[1]?.split("{")[1]?.split("}")[0] ?? "";
    const values = Object.fromEntries(
      [...block.matchAll(/(--iquji-[\w-]+):\s*([^;]+);/g)].map(
        ([, key, value]) => [key, value],
      ),
    );
    expect(values).toEqual(IQUJI_TOKENS.dark);
  }
});

test("public JSON and typed token exports match their source", async () => {
  const path = fileURLToPath(
    import.meta.resolve("@iquji-community/web-theme/tokens.json"),
  );
  expect(JSON.parse(readFileSync(path, "utf8"))).toEqual(IQUJI_TOKENS);
  const data = await import("@iquji-community/web-theme/tokens");
  expect(data.IQUJI_TOKENS).toEqual(IQUJI_TOKENS);
});

test.each([
  "light",
  "dark",
] as const)("%s focus, boundary and action contrast", async (theme) => {
  const token = await readThemeTokens(theme);
  for (const surface of [
    "surface",
    "surface-muted",
    "surface-raised",
    "surface-hover",
    "canvas",
  ]) {
    for (const border of [
      "focus",
      "control-border",
      "control-hover-border",
      "control-focus-border",
    ]) {
      expect(
        contrast(
          token("--iquji-color-" + border),
          token("--iquji-color-" + surface),
        ),
      ).toBeGreaterThanOrEqual(3);
    }
  }
  for (const action of ["primary", "danger", "primary-hover", "danger-hover"]) {
    expect(
      contrast(
        token("--iquji-color-action-contrast"),
        token("--iquji-color-action-" + action),
      ),
    ).toBeGreaterThanOrEqual(4.5);
  }
  expect(
    contrast(
      token("--iquji-color-disabled-text"),
      token("--iquji-color-disabled-fill"),
    ),
  ).toBeGreaterThanOrEqual(4.5);
  expect(token("--iquji-color-action-primary")).toBe("#8c1c21");
});

test("a light compact scope inside a dark document resolves its own aliases", async () => {
  const token = await readThemeTokens("dark");
  const scope = document.createElement("div");
  scope.dataset.iqujiThemeScope = "";
  scope.dataset.theme = "light";
  scope.dataset.density = "compact";
  document.body.append(scope);
  const values = getComputedStyle(scope);
  expect(luminance(values.getPropertyValue("--iquji-appearance-surface"))).toBe(
    luminance(IQUJI_TOKENS.light["--iquji-color-surface"]),
  );
  expect(values.getPropertyValue("--iquji-density-control-height").trim()).toBe(
    "36px",
  );
  expect(token("--iquji-density-control-height")).toBe("44px");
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

test("16 种风格的明暗色阶、边界和终端背景达到对比度要求", () => {
  const profiles = Object.entries(IQUJI_TOKENS.presets);
  expect(profiles).toHaveLength(16);
  for (const mode of ["light", "dark"] as const) {
    const combinations = new Set<string>();
    for (const [id, profile] of profiles) {
      const values: Record<string, string> = {
        ...IQUJI_TOKENS.light,
        ...IQUJI_TOKENS[mode],
        ...profile[mode],
      };
      const color = (key: string) => values[`--iquji-color-${key}`] ?? "";
      const check = (front: string, back: string, minimum = 4.5) => {
        expect(
          contrast(color(front), color(back)),
          `${id}/${mode} ${front} on ${back}`,
        ).toBeGreaterThanOrEqual(minimum);
      };
      combinations.add(JSON.stringify(values));
      expect(color("action-primary")).toBe(profile.color);
      for (const bg of [
        "canvas",
        "surface",
        "surface-muted",
        "surface-raised",
        "surface-hover",
      ]) {
        for (const key of [
          "text",
          "muted",
          "subtle",
          "accent",
          "accent-strong",
        ])
          check(key, bg);
        for (const key of [
          "focus",
          "control-border",
          "control-focus-border",
          "control-hover-border",
        ])
          check(key, bg, 3);
      }
      for (const action of [
        "primary",
        "primary-hover",
        "danger",
        "danger-hover",
      ])
        check("action-contrast", "action-" + action);
      check("accent-contrast", "accent");
      check("accent-strong", "accent-soft");
      check("terminal-text", "terminal-bg");
      check("action-contrast", "sidebar");
      for (const tone of [
        "info",
        "positive",
        "warning",
        "critical",
        "neutral",
        "disabled",
      ]) {
        check(tone + "-text", tone + "-fill");
        check(tone + "-text", "surface");
        check(tone + "-text", "surface-raised");
      }
    }
    expect(combinations.size).toBe(profiles.length);
  }
});

test("玻璃表面覆盖极端明暗底图后仍能分辨文字和控件边界", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const [id, preset] of Object.entries(IQUJI_TOKENS.presets)) {
      const tokens: Record<string, string> = {
        ...IQUJI_TOKENS.light,
        ...IQUJI_TOKENS[mode],
        ...preset[mode],
      };
      for (const appearance of [preset[mode], IQUJI_TOKENS.frosted]) {
        for (const [name, value] of Object.entries(appearance)) {
          if (
            !name.startsWith("--iquji-appearance-surface") ||
            !value.includes("transparent")
          )
            continue;
          const match = /var\((--iquji-color-surface[\w-]*)\)\s*(\d+)%/.exec(
            value,
          );
          if (!match?.[1] || !match[2]) throw new Error(value);
          const surface = tokens[match[1]]!;
          const alpha = Number(match[2]) / 100;
          // 浅色文字最怕白底透出，深色文字反之。
          const backdrop = mode === "dark" ? 255 : 0;
          const channels = surface
            .slice(1)
            .match(/../g)!
            .map((hex) =>
              Math.round(
                Number.parseInt(hex, 16) * alpha + backdrop * (1 - alpha),
              ),
            );
          // 除了平坦底色，逐个合成表面与控件渐变的高光色标。
          const layers = [channels];
          for (const key of [
            "--iquji-control-sheen",
            "--iquji-surface-sheen",
          ] as const) {
            for (const [color] of (appearance[key] ?? "").matchAll(
              /#[a-f0-9]{8}/gi,
            )) {
              const opacity = Number.parseInt(color.slice(-2), 16) / 255;
              layers.push(
                channels.map((channel, i) =>
                  Math.round(
                    channel * (1 - opacity) +
                      Number.parseInt(color.slice(i * 2 + 1, i * 2 + 3), 16) *
                        opacity,
                  ),
                ),
              );
            }
          }
          for (const layer of layers) {
            const rendered = `rgb(${layer.join(", ")})`;
            for (const key of [
              "text",
              "muted",
              "subtle",
              "accent",
              "critical-text",
              "warning-text",
              "info-text",
              "positive-text",
              "focus",
              "control-border",
            ]) {
              const minimum =
                key === "focus" || key === "control-border" ? 3 : 4.5;
              expect(
                contrast(tokens[`--iquji-color-${key}`]!, rendered),
                `${id} ${mode} ${key} / ${name} ${rendered}`,
              ).toBeGreaterThanOrEqual(minimum);
            }
          }
        }
      }
    }
  }
});
