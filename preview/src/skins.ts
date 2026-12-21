import {
  type IqujiDensity,
  type IqujiThemePreset,
  parseIqujiDensity,
  parseIqujiThemePreset,
} from "@iquji-community/web-theme";
import {
  IQUJI_TOKENS,
  type IqujiTokenName,
} from "@iquji-community/web-theme/tokens";

export const presets = IQUJI_TOKENS.presets;
export type Preset = IqujiThemePreset;
export type Skin = {
  preset: Preset;
  color: string;
  radius: number;
  shadow: number;
  density: IqujiDensity;
};
export const skinKey = "community-web:style";
export const legacyPresets = new Map<string, Preset>([
  ["standard", "iquji"],
  ["flat", "swiss"],
  ["cartoon", "neo-brutalism"],
  ["frosted", "glassmorphism"],
  ["soft", "neumorphism"],
  ["glass", "liquid-glass"],
]);

export function createSkin(
  preset: Preset,
  density: IqujiDensity = "standard",
): Skin {
  const { color, radius, shadow } = presets[preset];
  return { preset, color, radius, shadow, density };
}

export function parseSkin(text: string | null): Skin {
  try {
    const s = JSON.parse(text ?? "null");
    const id = parseIqujiThemePreset(s?.preset) ?? legacyPresets.get(s?.preset);
    if (id) {
      const next = createSkin(id, parseIqujiDensity(s.density));
      if (typeof s.color === "string" && /^#[a-f0-9]{6}$/i.test(s.color))
        next.color = s.color;
      if (Number.isInteger(s.radius) && s.radius >= 0 && s.radius <= 24)
        next.radius = s.radius;
      if (Number.isInteger(s.shadow) && s.shadow >= 0 && s.shadow <= 10)
        next.shadow = s.shadow;
      return next;
    }
  } catch {}
  return createSkin("iquji");
}

type Values = Partial<Record<IqujiTokenName, string>>;
function shade(hex: string, light: boolean) {
  const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const luminance = () =>
    rgb.reduce((sum, c, i) => {
      const v = c / 255;
      return (
        sum +
        (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4) *
          ([0.2126, 0.7152, 0.0722][i] ?? 0)
      );
    }, 0);
  // 保持主操作白字与明暗背景下链接的可读性。
  while (light ? luminance() < 0.54 : luminance() > 0.132) {
    rgb.forEach((c, i) => {
      rgb[i] = light ? Math.min(255, c + 5) : Math.max(0, c - 5);
    });
  }
  return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

function values(s: Skin, dark: boolean): Values {
  const { preset: p, color, radius: r, shadow: n } = s;
  const profile = presets[p];
  const v: Values = { ...(dark ? profile.dark : profile.light) };
  if (color !== profile.color) {
    const action = shade(color, false);
    const accent = dark ? shade(color, true) : action;
    Object.assign(v, {
      "--iquji-color-action-primary": action,
      "--iquji-color-action-primary-hover": `color-mix(in srgb, ${action} 85%, black)`,
      "--iquji-color-accent": accent,
      "--iquji-color-accent-strong": accent,
      "--iquji-color-accent-soft": `color-mix(in srgb, ${accent} ${dark ? 16 : 9}%, var(--iquji-color-surface))`,
      "--iquji-color-focus": accent,
      "--iquji-color-control-focus-border": accent,
      "--iquji-color-selection": `color-mix(in srgb, ${accent} 22%, transparent)`,
    } satisfies Values);
  }
  if (r !== profile.radius) {
    for (const [index, size] of (
      ["xs", "sm", "md", "lg", "xl", "2xl"] as const
    ).entries()) {
      v[`--iquji-radius-${size}`] =
        `${Math.round(r * ([0.5, 0.75, 1, 1.3, 1.55, 1.85][index] ?? 1))}px`;
    }
    v["--iquji-radius-control"] = "var(--iquji-radius-md)";
    v["--iquji-control-outline-radius"] = "var(--iquji-radius-control)";
    v["--iquji-radius-panel"] = "var(--iquji-radius-lg)";
    v["--iquji-radius-overlay"] = "var(--iquji-radius-xl)";
  }
  if (n !== profile.shadow) {
    const edge = dark ? "#ffffff14" : "#ffffffd9";
    const shade = dark ? "#060814b3" : "#7384a354";
    const pair = `${n}px ${n}px ${n * 2}px ${shade}, -${n}px -${n}px ${n * 2}px ${edge}`;
    const shadow =
      n === 0
        ? "none"
        : ["pixel", "neo-brutalism", "hand-drawn", "cyberpunk"].includes(p)
          ? `${n}px ${n}px 0 var(--iquji-color-text)`
          : p === "neumorphism"
            ? pair
            : `0 ${n}px ${n * 4}px rgb(17 44 85 / ${dark ? 35 : 15}%)`;
    v["--iquji-control-shadow"] = shadow;
    v["--iquji-shadow-control"] = shadow;
    v["--iquji-field-shadow"] =
      p === "neumorphism" && n
        ? `inset ${pair.replace(", -", ", inset -")}`
        : shadow;
    v["--iquji-shadow-surface"] = shadow;
    v["--iquji-shadow-raised"] = shadow;
    v["--iquji-shadow-overlay"] = n
      ? `${shadow}, 0 12px 40px #0a1a3021`
      : "none";
    v["--iquji-shadow-modal"] = n ? `${shadow}, 0 16px 64px #0a1a3033` : "none";
  }
  return v;
}

function block(selector: string, tokens: Values) {
  if (!Object.keys(tokens).length) return "";
  return `${selector} {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}\n`;
}
// 只影响根、未指定风格的区域及同风格示例。保留其他显式局部主题。
const selector = (s: Skin) =>
  `:is(:root,[data-iquji-theme-scope]:where(:not([data-preset]),[data-preset="${s.preset}"]))`;
export function skinCss(s: Skin) {
  const scope = selector(s);
  const lightValues = values(s, false);
  const darkValues = values(s, true);
  for (const key of Object.keys(darkValues) as IqujiTokenName[]) {
    // 深色模式重新赋值的变量必须保留同等优先级。
    if (
      darkValues[key] === lightValues[key] &&
      !Object.hasOwn(IQUJI_TOKENS.dark, key)
    )
      delete darkValues[key];
  }
  let css =
    block(scope, lightValues) +
    block(`${scope}[data-theme="dark"]`, darkValues);
  if (Object.keys(darkValues).length) {
    css += `@media (prefers-color-scheme: dark) {\n${block(`${scope}:not([data-theme])`, darkValues)}}\n`;
  }
  if (s.preset === "liquid-glass" || s.preset === "glassmorphism") {
    css += `@supports not (backdrop-filter: blur(1px)) {\n${block(scope, IQUJI_TOKENS.reducedTransparency)}}\n`;
    css += `@media (prefers-reduced-transparency: reduce) {\n${block(scope, IQUJI_TOKENS.reducedTransparency)}}\n`;
  }
  if (
    lightValues["--iquji-motion-control"] ||
    lightValues["--iquji-motion-overlay"]
  ) {
    css += `@media (prefers-reduced-motion: reduce) {\n${block(scope, IQUJI_TOKENS.reducedMotion)}}\n`;
  }
  return css;
}
export function exportedSkin(s: Skin) {
  const scope = selector(s);
  const density = s.density === "standard" ? {} : IQUJI_TOKENS[s.density];
  return (
    skinCss(s) + block(scope, density) ||
    block(scope, {
      "--iquji-color-action-primary":
        IQUJI_TOKENS.light["--iquji-color-action-primary"],
      "--iquji-radius-control": IQUJI_TOKENS.light["--iquji-radius-control"],
      "--iquji-control-shadow": IQUJI_TOKENS.light["--iquji-control-shadow"],
    })
  );
}
