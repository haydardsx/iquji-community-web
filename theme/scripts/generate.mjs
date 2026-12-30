import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { IQUJI_TOKENS as tokens } from "../src/tokens.ts";

import { tokenDocs } from "./token-docs.mjs";

// Resolve aliases in every supported combination before writing release files.
function verifyAliases(values) {
  const resolved = new Set();
  function visit(name, path) {
    if (resolved.has(name)) return;
    if (!Object.hasOwn(values, name) || path.includes(name))
      throw new Error("Invalid token chain " + [...path, name].join(" → "));
    for (const [, reference] of values[name].matchAll(
      /var\(\s*(--iquji-[\w-]+)/g,
    ))
      visit(reference, [...path, name]);
    resolved.add(name);
  }
  for (const name of Object.keys(values)) visit(name, []);
}

for (const [id, preset] of Object.entries(tokens.presets)) {
  for (const key of Object.keys({ ...preset.light, ...preset.dark })) {
    if (!Object.hasOwn(tokens.light, key))
      throw new Error(`风格 ${id} 使用了未声明的令牌 ${key}`);
  }
  for (const mode of [preset.light, { ...tokens.dark, ...preset.dark }])
    for (const density of [{}, tokens.compact, tokens.spacious])
      for (const appearance of [
        {},
        tokens.flat,
        tokens.frosted,
        tokens.reducedTransparency,
        { ...tokens.frosted, ...tokens.reducedTransparency },
      ])
        for (const motion of [{}, tokens.reducedMotion])
          verifyAliases({
            ...tokens.light,
            ...mode,
            ...density,
            ...appearance,
            ...motion,
          });
}

const header = "Generated from theme/src/tokens.ts by bun run generate.";
const scope = "[data-iquji-theme-scope]";
const selectors = (filter = "") => `:root${filter},\n${scope}${filter}`;
const block = (selector, values) => {
  const entries = Object.entries(values).map(
    ([name, value]) => `  ${name}: ${value};`,
  );
  return [`${selector} {`, ...entries, "}"].join("\n");
};
const media = (condition, body) =>
  `@media (${condition}) {\n${body.replace(/^(?=.)/gm, "  ")}\n}`;
const css = (...rules) => `/* ${header} */\n${rules.join("\n\n")}\n`;
const dark = { "color-scheme": "dark", ...tokens.dark };
// 预设只声明差异。保持和基础选择器相同的优先级，允许可选外观与局部样式覆盖。
const presets = Object.entries(tokens.presets)
  .filter(([, preset]) => Object.keys(preset.light).length)
  .map(([id, { light, dark }]) => ({
    filter: `:where([data-preset="${id}"])`,
    light,
    dark: Object.fromEntries(Object.entries(dark).filter(
      ([key, value]) => light[key] !== value || Object.hasOwn(tokens.dark, key),
    )),
  }));
const darkRules = (condition) => [
  block(selectors(condition), dark),
  ...presets.map(({ filter, dark }) => block(selectors(filter + condition), dark)),
].join("\n\n");
const glassSelector = selectors(':is([data-preset="glassmorphism"],[data-preset="liquid-glass"])');
function opaqueFallback(selector) {
  const solid = block(selector, tokens.reducedTransparency);
  return [
    media("prefers-reduced-transparency: reduce", solid),
    media("forced-colors: active", solid),
    "@supports not (backdrop-filter: blur(1px)) {\n" + solid + "\n}",
    "@supports not (color: color-mix(in srgb, black, white)) {\n" + solid + "\n}",
  ];
}
const theme = css(
  block(selectors(), { "color-scheme": "light", ...tokens.light }),
  ...presets.map(({ filter, light }) => block(selectors(filter), light)),
  darkRules('[data-theme="dark"]'),
  block(selectors('[data-density="compact"]'), tokens.compact),
  block(selectors('[data-density="spacious"]'), tokens.spacious),
  media("prefers-color-scheme: dark", darkRules(":not([data-theme])")),
  media("prefers-reduced-motion: reduce", block(selectors(), tokens.reducedMotion)),
  ...opaqueFallback(glassSelector),
);
const flat = css(block(selectors('[data-appearance="flat"]'), tokens.flat));
const frostedSelector = selectors('[data-appearance="frosted"]');
const frosted = css(
  block(frostedSelector, tokens.frosted),
  ...opaqueFallback(frostedSelector),
);

const defaults = tokens.light;
const duration = Object.fromEntries(
  ["control", "overlay", "route"].map((key) => {
    const value = defaults[`--iquji-motion-${key}`];
    if (!/^\d+(?:\.\d+)?ms$/.test(value))
      throw new Error(`Expected milliseconds for ${key}`);
    return [key, Number.parseFloat(value) / 1000];
  }),
);
const easing = Object.fromEntries(
  ["standard", "enter", "exit"].map((key) => {
    const value = defaults[`--iquji-ease-${key}`];
    const curve = /^cubic-bezier\(([^)]+)\)$/
      .exec(value)?.[1]
      .split(",")
      .map(Number);
    if (curve?.length !== 4 || !curve.every(Number.isFinite))
      throw new Error(`Invalid easing for ${key}`);
    return [key, curve];
  }),
);
const terminal = {
  background: defaults["--iquji-color-terminal-bg"],
  foreground: defaults["--iquji-color-terminal-text"],
  cursor: defaults["--iquji-color-terminal-cursor"],
  selectionBackground: defaults["--iquji-color-terminal-selection"],
};
function constants(values) {
  return `// ${header}\n${Object.entries(values)
    .map(
      ([name, data]) =>
        `export const ${name} = ${JSON.stringify(data, null, 2)} as const;\n`,
    )
    .join("\n")}`;
}

const files = {
  "docs/tokens.md": tokenDocs(tokens),
  "docs/tokens.zh-CN.md": tokenDocs(tokens, true),
  "theme/src/tokens.css": theme,
  "appearance/src/flat.css": flat,
  "appearance/src/frosted.css": frosted,
  "motion/src/theme-defaults.ts": constants({
    IQUJI_MOTION_DURATION: duration,
    IQUJI_MOTION_EASING: easing,
  }),
  "terminal/src/theme-defaults.ts": constants({
    IQUJI_TERMINAL_THEME_DEFAULTS: terminal,
  }),
};
for (const [file, content] of Object.entries(files)) {
  const path = fileURLToPath(new URL("../../" + file, import.meta.url));
  if (process.argv.includes("--check")) {
    if (readFileSync(path, "utf8") !== content)
      throw new Error(`${file} is stale. Run bun run generate in theme.`);
  } else writeFileSync(path, content);
}
