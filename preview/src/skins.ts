import type { IqujiDensity } from "@iquji-community/web-theme";
import {
  IQUJI_TOKENS,
  type IqujiTokenName,
} from "@iquji-community/web-theme/tokens";

export const presets = {
  standard: ["默认", "Default", "#8c1c21", 8, 0],
  flat: ["平面", "Flat", "#8c1c21", 0, 0],
  cartoon: ["卡通", "Cartoon", "#6740c9", 14, 4],
  frosted: ["扁平磨砂", "Frosted", "#155bba", 11, 2],
  soft: ["新拟态", "Neumorphic", "#425b99", 15, 6],
  glass: ["液态玻璃", "Liquid glass", "#0d6990", 22, 5],
} as const;
export type Preset = keyof typeof presets;
export type Skin = {
  preset: Preset;
  color: string;
  radius: number;
  shadow: number;
  density: IqujiDensity;
};
export function createSkin(
  preset: Preset,
  density: IqujiDensity = "standard",
): Skin {
  const [, , color, radius, shadow] = presets[preset];
  return { preset, color, radius, shadow, density };
}
export function parseSkin(text: string | null): Skin {
  try {
    const s = JSON.parse(text ?? "null");
    if (
      s &&
      typeof s.preset === "string" &&
      Object.hasOwn(presets, s.preset) &&
      typeof s.color === "string" &&
      /^#[a-f0-9]{6}$/i.test(s.color) &&
      Number.isInteger(s.radius) &&
      s.radius >= 0 &&
      s.radius <= 24 &&
      Number.isInteger(s.shadow) &&
      s.shadow >= 0 &&
      s.shadow <= 10 &&
      ["standard", "compact", "spacious"].includes(s.density)
    ) {
      return {
        preset: s.preset,
        color: s.color,
        radius: s.radius,
        shadow: s.shadow,
        density: s.density,
      };
    }
  } catch {}
  return createSkin("standard");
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
  // White button labels and text links on both light and dark surfaces.
  while (light ? luminance() < 0.54 : luminance() > 0.132) {
    rgb.forEach((c, i) => {
      rgb[i] = light ? Math.min(255, c + 5) : Math.max(0, c - 5);
    });
  }
  return `#${rgb.map((n) => n.toString(16).padStart(2, "0")).join("")}`;
}

function values(s: Skin, dark: boolean): Values {
  const { preset: p, color, radius: r, shadow: n } = s;
  const soft = p === "soft",
    ink = p === "cartoon",
    glass = p === "glass";
  const clear = glass || p === "frosted";
  const v: Values = p === "flat" ? { ...IQUJI_TOKENS.flat } : {};
  if (color !== "#8c1c21") {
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
  if (r !== 8 || p !== "standard") {
    for (const [index, size] of (
      ["xs", "sm", "md", "lg", "xl", "2xl"] as const
    ).entries()) {
      v[`--iquji-radius-${size}`] =
        `${Math.round(r * ([0.5, 0.75, 1, 1.3, 1.55, 1.85][index] ?? 1))}px`;
    }
    v["--iquji-radius-control"] = "var(--iquji-radius-md)";
    v["--iquji-radius-panel"] = "var(--iquji-radius-lg)";
    v["--iquji-radius-overlay"] = "var(--iquji-radius-xl)";
  }
  const edge = dark ? "#b5adcf" : "#302348";
  if (ink)
    Object.assign(v, {
      "--iquji-color-canvas": dark ? "#211b30" : "#fff7da",
      "--iquji-color-surface": dark ? "#2b2439" : "#fffdf6",
      "--iquji-color-surface-muted": dark ? "#423559" : "#ffefbf",
      "--iquji-color-text": dark ? "#f6eeff" : edge,
      "--iquji-color-border": edge,
      "--iquji-color-border-strong": edge,
      "--iquji-color-control-border": edge,
      "--iquji-control-edge": edge,
      "--iquji-border-width": "2px",
      "--iquji-font-weight-medium": "650",
      "--iquji-font-sans":
        'ui-rounded,"Arial Rounded MT Bold","PingFang SC",system-ui,sans-serif',
    } satisfies Values);
  if (soft) {
    const base = dark ? "#252c39" : "#e7ecf4";
    Object.assign(v, {
      "--iquji-color-canvas": base,
      "--iquji-color-surface": base,
      "--iquji-color-surface-raised": base,
      "--iquji-color-surface-muted": dark ? "#202632" : "#e0e6ef",
      "--iquji-color-surface-hover": dark ? "#303948" : "#dbe2ec",
      "--iquji-color-border": dark ? "#ffffff0f" : "#2435500a",
      "--iquji-color-border-strong": dark ? "#ffffff30" : "#2435501a",
      "--iquji-color-control-border": dark ? "#929dac" : "#737e91",
      "--iquji-color-muted": dark ? "#c5cddc" : "#485669",
    } satisfies Values);
  }
  if (clear) {
    const tint = glass
      ? dark
        ? "#142337"
        : "#daeaf9"
      : dark
        ? "#141a25"
        : "#edf2fa";
    Object.assign(v, {
      "--iquji-color-canvas": tint,
      "--iquji-color-surface": dark ? "#192333" : "#f7fbff",
      "--iquji-color-surface-muted": dark ? "#253344" : "#e7eef7",
      "--iquji-color-surface-hover": dark ? "#364356" : "#d9e9fa",
      "--iquji-appearance-surface": `color-mix(in srgb, var(--iquji-color-surface) ${glass ? 62 : 82}%, transparent)`,
      "--iquji-appearance-surface-raised":
        "color-mix(in srgb, var(--iquji-color-surface-raised) 91%, transparent)",
      "--iquji-color-border": dark ? "#dbedff38" : "#41649026",
      "--iquji-color-border-strong": dark ? "#e9f5ff47" : "#45699942",
      "--iquji-surface-backdrop-filter": glass
        ? "blur(22px) saturate(1.55)"
        : "blur(16px) saturate(1.18)",
      "--iquji-canvas-image": glass
        ? `radial-gradient(ellipse at 5% 6%, ${dark ? "#004364" : "#b9e6fb"},transparent 53%),radial-gradient(ellipse at 97% 22%,${dark ? "#48305b" : "#ded5fa"},transparent 60%)`
        : "linear-gradient(130deg,#89b7fb1a,#b2aaff18)",
    } satisfies Values);
    if (glass) {
      v["--iquji-control-sheen"] =
        "linear-gradient(170deg,#ffffff35 0%,#ffffff00 48%,#0066940c 64%,#ffffff29)";
      v["--iquji-surface-sheen"] =
        "linear-gradient(145deg,#ffffff20 0%,transparent 42%,#aeccff18)";
    }
  }
  if (n > 0 || p !== "standard") {
    const light = dark ? "#ffffff16" : "#ffffffef";
    const shade = dark ? "#060814b3" : "#7384a354";
    const pair = `${n}px ${n}px ${n * 2}px ${shade}, -${n}px -${n}px ${n * 2}px ${light}`;
    const shadow =
      n === 0
        ? "none"
        : ink
          ? `${n}px ${n}px 0 ${edge}`
          : soft
            ? pair
            : `${glass ? `inset 0 1px 1px ${light}, inset 0 -1px 1px #6f92bb50, ` : ""}0 ${n}px ${n * 4}px rgb(17 44 85 / ${dark ? 35 : 15}%)`;
    v["--iquji-control-shadow"] = shadow;
    v["--iquji-shadow-control"] = shadow;
    v["--iquji-field-shadow"] =
      soft && n ? `inset ${pair.replace(", -", ", inset -")}` : shadow;
    v["--iquji-shadow-surface"] = shadow;
    v["--iquji-shadow-raised"] = shadow;
    if (n) {
      v["--iquji-shadow-overlay"] = `${shadow}, 0 12px 40px #0a1a3021`;
      v["--iquji-shadow-modal"] = `${shadow}, 0 16px 64px #0a1a3033`;
    }
  }
  return v;
}

function block(selector: string, tokens: Values) {
  if (!Object.keys(tokens).length) return "";
  return `${selector} {\n${Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}\n`;
}
const scope = ":is(:root, [data-iquji-theme-scope])";
export function skinCss(s: Skin) {
  const lightValues = values(s, false);
  const darkValues = values(s, true);
  for (const key of Object.keys(darkValues) as IqujiTokenName[]) {
    // Values that the theme itself redefines in dark mode need equal specificity.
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
  if (s.preset === "glass" || s.preset === "frosted") {
    css += `@media (prefers-reduced-transparency: reduce) {\n${block(scope, IQUJI_TOKENS.reducedTransparency)}}\n`;
  }
  return css;
}
export function exportedSkin(s: Skin) {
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
