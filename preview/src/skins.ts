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
export const materials = ["preset", "solid", "frosted", "glass"] as const;
export type Preset = IqujiThemePreset;
export type Skin = {
  preset: Preset;
  material: (typeof materials)[number];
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
  material: Skin["material"] = "preset",
): Skin {
  const { color, radius, shadow } = presets[preset];
  return { preset, material, color, radius, shadow, density };
}

export function switchPreset(s: Skin, preset: Preset): Skin {
  const current = presets[s.preset];
  const next = createSkin(preset, s.density, s.material);
  if (s.color.toLowerCase() !== current.color.toLowerCase())
    next.color = s.color;
  if (s.radius !== current.radius) next.radius = s.radius;
  if (s.shadow !== current.shadow) next.shadow = s.shadow;
  return next;
}

export function parseSkin(text: string | null): Skin {
  try {
    const s = JSON.parse(text ?? "null");
    const id = parseIqujiThemePreset(s?.preset) ?? legacyPresets.get(s?.preset);
    if (id) {
      const next = createSkin(
        id,
        parseIqujiDensity(s.density),
        materials.find((material) => material === s.material),
      );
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
  while (light ? luminance() < 0.54 : luminance() > 0.105) {
    rgb.forEach((c, i) => {
      rgb[i] = light ? Math.min(255, c + 5) : Math.max(0, c - 5);
    });
  }
  return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

function surfaceValues(material: Skin["material"], dark: boolean): Values {
  if (material === "preset") return {};
  const { reducedTransparency: solid, frosted } = IQUJI_TOKENS;
  if (material === "solid") return solid;
  // 只取材质令牌，不带入磨砂样式的圆角、边框和阴影。
  if (material === "frosted")
    return {
      ...solid,
      "--iquji-appearance-surface": frosted["--iquji-appearance-surface"],
      "--iquji-appearance-surface-raised":
        frosted["--iquji-appearance-surface-raised"],
      "--iquji-surface-backdrop-filter":
        frosted["--iquji-surface-backdrop-filter"],
    };
  // 液态玻璃原有的彩色高光只适合自身配色。跨风格时用当前表面色，深色浮层再提高不透明度。
  return {
    ...solid,
    "--iquji-appearance-surface":
      "color-mix(in srgb, var(--iquji-color-surface) 94%, transparent)",
    "--iquji-appearance-surface-raised": `color-mix(in srgb, var(--iquji-color-surface-raised) ${dark ? 95 : 94}%, transparent)`,
    "--iquji-surface-backdrop-filter":
      presets["liquid-glass"].light["--iquji-surface-backdrop-filter"] ??
      frosted["--iquji-surface-backdrop-filter"],
    "--iquji-surface-sheen":
      "linear-gradient(135deg, var(--iquji-color-surface-raised), transparent 42%, var(--iquji-color-surface))",
  };
}

function values(s: Skin, dark: boolean): Values {
  const { preset: p, color, radius: r, shadow: n } = s;
  const profile = presets[p];
  const v: Values = {
    ...(dark ? profile.dark : profile.light),
    ...surfaceValues(s.material, dark),
  };
  if (color.toLowerCase() !== profile.color.toLowerCase()) {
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
  `:is(:root,[data-iquji-theme-scope]:where(:not([data-appearance])):where(:not([data-preset]),[data-preset="${s.preset}"]))`;
export function skinCss(s: Skin) {
  const scope = selector(s);
  const profile = presets[s.preset];
  const lightValues = values(s, false);
  const darkValues = values(s, true);
  for (const key of Object.keys(darkValues) as IqujiTokenName[]) {
    // 深色模式重新赋值的变量必须保留同等优先级。
    if (
      darkValues[key] === lightValues[key] &&
      !Object.hasOwn(IQUJI_TOKENS.dark, key) &&
      profile.dark[key] === profile.light[key]
    )
      delete darkValues[key];
  }
  let css =
    block(scope, lightValues) +
    block(`${scope}[data-theme="dark"]`, darkValues);
  if (Object.keys(darkValues).length) {
    css += `@media (prefers-color-scheme: dark) {\n${block(`${scope}:not([data-theme])`, darkValues)}}\n`;
  }
  // 已选深色和跟随系统的选择器多一层属性，偏好降级必须覆盖这两种情况。
  const preferenceScope = `${scope},\n${scope}[data-theme="dark"],\n${scope}:not([data-theme])`;
  if (
    [lightValues, darkValues].some(
      (tokens) =>
        tokens["--iquji-surface-backdrop-filter"] &&
        tokens["--iquji-surface-backdrop-filter"] !== "none",
    )
  ) {
    const opaque = block(preferenceScope, IQUJI_TOKENS.reducedTransparency);
    for (const condition of [
      "@supports not (backdrop-filter: blur(1px))",
      "@supports not (color: color-mix(in srgb, black, white))",
      "@media (prefers-reduced-transparency: reduce)",
      "@media (forced-colors: active)",
    ])
      css += `${condition} {\n${opaque}}\n`;
  }
  if (
    lightValues["--iquji-motion-control"] ||
    lightValues["--iquji-motion-overlay"]
  ) {
    css += `@media (prefers-reduced-motion: reduce) {\n${block(preferenceScope, IQUJI_TOKENS.reducedMotion)}}\n`;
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
