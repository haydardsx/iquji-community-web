import { expect, test } from "bun:test";
import { IQUJI_THEME_PRESETS } from "@iquji-community/web-theme";
import { IQUJI_TOKENS } from "@iquji-community/web-theme/tokens";
import {
  createSkin,
  exportedSkin,
  materials,
  parseSkin,
  skinCss,
  switchPreset,
} from "./skins";

test("读取历史风格时保留有效的品牌、间距与阴影设置", () => {
  const legacy = {
    standard: "iquji",
    flat: "swiss",
    cartoon: "neo-brutalism",
    frosted: "glassmorphism",
    soft: "neumorphism",
    glass: "liquid-glass",
  } as const;
  const preferences = {
    radius: 3,
    density: "compact",
    shadow: 0,
    color: "#335599",
  } as const;
  for (const [old, preset] of Object.entries(legacy)) {
    const saved = JSON.stringify({ preset: old, ...preferences });
    expect(parseSkin(saved)).toEqual({
      preset,
      material: "preset",
      ...preferences,
    });
  }
});

test("无效存储逐项恢复默认值", () => {
  for (const saved of [
    null,
    "{",
    "[]",
    '{"preset":"unknown"}',
    '{"preset":"constructor"}',
  ]) {
    expect(parseSkin(saved)).toEqual(createSkin("iquji"));
  }
  const saved = JSON.stringify({
    preset: "linear",
    color: "#abc",
    radius: -1,
    shadow: 100,
    density: "medium",
    material: "unknown",
  });
  expect(parseSkin(saved)).toEqual(createSkin("linear"));
});

test("切换风格保留材质、密度和手动设置，未调整的属性跟随新风格", () => {
  const original = createSkin("liquid-glass", "spacious", "solid");
  const next = createSkin("linear", "spacious", "solid");
  expect(switchPreset(original, "linear")).toEqual(next);
  expect(
    switchPreset(
      { ...original, color: original.color.toUpperCase(), shadow: 0 },
      "linear",
    ),
  ).toEqual({
    ...next,
    shadow: 0,
  });
  const custom = { color: "#164591", radius: 0, shadow: 0 };
  expect(switchPreset({ ...original, ...custom }, "glassmorphism")).toEqual({
    ...createSkin("glassmorphism", "spacious", "solid"),
    ...custom,
  });
});

test("四档材质独立于配色和密度，存储和复制均保留材质与降级规则", () => {
  expect(materials).toEqual(["preset", "solid", "frosted", "glass"]);
  const filter = "--iquji-surface-backdrop-filter";
  for (const id of IQUJI_THEME_PRESETS) {
    for (const material of materials) {
      const skin = createSkin(id, "compact", material);
      expect(parseSkin(JSON.stringify(skin))).toEqual(skin);
      const css = exportedSkin(skin);
      expect(css).toContain(skinCss(skin));
      expect(css).toContain("--iquji-control-height: 36px;");
      expect(css).toContain(`[data-preset="${id}"]`);
      expect(css).toContain(":not([data-appearance])");
      const light = css.split("}")[0] ?? "";
      const preset = IQUJI_TOKENS.presets[id].light;
      if (preset["--iquji-color-surface"])
        expect(light).toContain(
          `--iquji-color-surface: ${preset["--iquji-color-surface"]};`,
        );
      if (material === "preset") {
        if (preset[filter])
          expect(light).toContain(`${filter}: ${preset[filter]};`);
        else expect(light).not.toContain(filter);
      } else if (material === "solid") {
        for (const [key, value] of Object.entries(
          IQUJI_TOKENS.reducedTransparency,
        ))
          expect(light).toContain(`${key}: ${value};`);
      } else {
        const frosted = material === "frosted";
        const source = frosted
          ? IQUJI_TOKENS.frosted
          : IQUJI_TOKENS.presets["liquid-glass"].light;
        expect(light).toContain(`${filter}: ${source[filter]};`);
        expect(light).toContain(
          `--iquji-surface-sheen: ${frosted ? "none" : "linear-gradient"}`,
        );
        for (const condition of [
          "@media (prefers-reduced-transparency: reduce)",
          "@media (forced-colors: active)",
          "@supports not (backdrop-filter: blur(1px))",
          "@supports not (color: color-mix(in srgb, black, white))",
        ]) {
          const fallback = css.split(condition)[1]?.split("}")[0] ?? "";
          expect(fallback).toContain('[data-theme="dark"]');
          expect(fallback).toContain(":not([data-theme])");
          expect(fallback).toContain(`${filter}: none;`);
          expect(fallback).toContain(
            "--iquji-appearance-surface: var(--iquji-color-surface);",
          );
        }
      }
    }
  }
});

test("切换材质覆盖玻璃风格的深色规则，显式深色与跟随系统一致", () => {
  for (const id of ["glassmorphism", "liquid-glass"] as const) {
    for (const material of ["solid", "frosted", "glass"] as const) {
      const css = skinCss(createSkin(id, "standard", material));
      const dark = css.split('[data-theme="dark"] {')[1]?.split("}")[0] ?? "";
      const system = css.split(":not([data-theme]) {")[1]?.split("}")[0] ?? "";
      expect(dark).toBe(system);
      const expected =
        material === "glass"
          ? "color-mix(in srgb, var(--iquji-color-surface-raised) 95%, transparent)"
          : (material === "solid"
              ? IQUJI_TOKENS.reducedTransparency
              : IQUJI_TOKENS.frosted)["--iquji-appearance-surface-raised"];
      expect(dark).toContain(`--iquji-appearance-surface-raised: ${expected};`);
      if (material !== "glass")
        expect(dark).toContain("--iquji-surface-sheen: none;");
    }
  }
});

test("所有风格的磨砂和玻璃表面覆盖黑白底图时，正文与焦点仍可辨认", () => {
  function brightness(hex: string, alpha = 1, backdrop = 0) {
    if (!/^#[a-f\d]{6}$/i.test(hex)) throw new Error(`缺少颜色值 ${hex}`);
    return [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
      const channel = Number.parseInt(
        hex.slice(1 + index * 2, 3 + index * 2),
        16,
      );
      const c = Math.round(channel * alpha + backdrop * (1 - alpha)) / 255;
      return (
        sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
      );
    }, 0.05);
  }
  const tokens = (css: string) =>
    Object.fromEntries(
      [...css.matchAll(/(--iquji-[\w-]+):\s*([^;]+);/g)].map(
        ([, name, value]) => [name, value],
      ),
    );
  for (const material of ["frosted", "glass"] as const) {
    for (const id of IQUJI_THEME_PRESETS) {
      const css = exportedSkin(createSkin(id, "standard", material));
      const light = tokens(css.split("}")[0] ?? "");
      const dark = tokens(
        css.split('[data-theme="dark"] {')[1]?.split("}")[0] ?? "",
      );
      for (const mode of ["light", "dark"] as const) {
        const colors: Record<string, string> = {
          ...IQUJI_TOKENS.light,
          ...IQUJI_TOKENS[mode],
          ...light,
          ...(mode === "dark" && dark),
        };
        const backdrops: number[] = [];
        for (const surface of ["surface", "surface-raised"]) {
          const fill = colors[`--iquji-appearance-${surface}`] ?? "";
          const alpha = Number(fill.match(/(\d+)%/)?.[1]) / 100;
          backdrops.push(
            brightness(
              colors[`--iquji-color-${surface}`] ?? "",
              alpha,
              mode === "light" ? 0 : 255,
            ),
          );
        }
        for (const [, stop] of (colors["--iquji-surface-sheen"] ?? "").matchAll(
          /var\((--iquji-color-[\w-]+)\)/g,
        )) {
          if (stop) backdrops.push(brightness(colors[stop] ?? ""));
        }
        for (const role of [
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
          const front = brightness(colors[`--iquji-color-${role}`] ?? "");
          const ratios = backdrops.map(
            (back) => Math.max(front, back) / Math.min(front, back),
          );
          expect(
            Math.min(...ratios),
            `${id} ${mode} ${material} ${role}`,
          ).toBeGreaterThanOrEqual(
            role === "focus" || role === "control-border" ? 3 : 4.5,
          );
        }
      }
    }
  }
});

test("每种风格都能恢复设置并复制公开令牌，手动调节的圆角覆盖原始轮廓", () => {
  for (const id of IQUJI_THEME_PRESETS) {
    const value = createSkin(id, "compact");
    expect(parseSkin(JSON.stringify(value))).toEqual(value);
    const custom = { ...value, color: "#164591", radius: 9, shadow: 0 };
    const css = exportedSkin(custom);
    expect(css).toContain("--iquji-control-height: 36px;");
    expect(css).toContain("--iquji-radius-md: 9px;");
    expect(css).toContain(
      "--iquji-control-outline-radius: var(--iquji-radius-control);",
    );
    expect(css).toContain("--iquji-color-action-primary: #164591;");
    expect(css).toContain('[data-theme="dark"]');
    expect(css).toContain("@media (prefers-color-scheme: dark)");
    for (const [, key] of css.matchAll(/(--iquji-[a-z0-9-]+):/g))
      expect(key && Object.hasOwn(IQUJI_TOKENS.light, key)).toBe(true);
  }
});

test("复制 CSS 保留减少动效和透明度偏好", () => {
  for (const id of ["glassmorphism", "liquid-glass"] as const) {
    const css = skinCss(createSkin(id));
    expect(css).toContain("@media (prefers-reduced-transparency: reduce)");
    expect(css).toContain("@supports not (backdrop-filter: blur(1px))");
    expect(css).toContain("@media (forced-colors: active)");
    expect(css).toContain("--iquji-surface-backdrop-filter: none;");
  }
  const css = skinCss(createSkin("linear"));
  expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  expect(css).toContain("--iquji-motion-control: 0.01ms;");
});
