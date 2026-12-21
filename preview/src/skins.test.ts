import { expect, test } from "bun:test";
import { IQUJI_THEME_PRESETS } from "@iquji-community/web-theme";
import { IQUJI_TOKENS } from "@iquji-community/web-theme/tokens";
import { createSkin, exportedSkin, parseSkin, skinCss } from "./skins";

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
    expect(parseSkin(saved)).toEqual({ preset, ...preferences });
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
  });
  expect(parseSkin(saved)).toEqual(createSkin("linear"));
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
    expect(css).toContain("--iquji-surface-backdrop-filter: none;");
  }
  const css = skinCss(createSkin("linear"));
  expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  expect(css).toContain("--iquji-motion-control: 0.01ms;");
});
