import { IQUJI_THEME_PRESETS, type IqujiThemePreset } from "./preset-ids.js";

type Profile = readonly [
  zh: string,
  en: string,
  action: string,
  highlight: string,
  paper: string,
  night: string,
  radius: number,
  depth: number,
];

// 主操作保持白字，深色界面的链接、键盘焦点和选中背景使用独立的亮色。
const profiles: Record<IqujiThemePreset, Profile> = {
  iquji: ["iquji", "iquji", "#8c1c21", "#ff979a", "#f8f9f7", "#111216", 8, 1],
  linear: [
    "线性风格",
    "Linear",
    "#5155bb",
    "#b4b8ff",
    "#f7f8fa",
    "#101116",
    6,
    0,
  ],
  glassmorphism: [
    "玻璃拟态",
    "Glassmorphism",
    "#8a5022",
    "#f8c895",
    "#fbf0dc",
    "#241d19",
    11,
    2,
  ],
  "liquid-glass": [
    "液态玻璃",
    "Liquid glass",
    "#095b94",
    "#87e5ff",
    "#dceffb",
    "#102135",
    22,
    5,
  ],
  aurora: [
    "极光风",
    "Aurora",
    "#076559",
    "#7cf4da",
    "#e8f4f6",
    "#151a32",
    13,
    3,
  ],
  claymorphism: [
    "黏土拟态",
    "Claymorphism",
    "#a13269",
    "#ffbada",
    "#fdf1f6",
    "#291928",
    18,
    5,
  ],
  neumorphism: [
    "新拟态",
    "Neumorphism",
    "#35578a",
    "#bcd7ff",
    "#e7ecf4",
    "#252c39",
    15,
    6,
  ],
  cyberpunk: [
    "赛博朋克",
    "Cyberpunk",
    "#96306b",
    "#57f4ed",
    "#ebfaff",
    "#100e1d",
    2,
    3,
  ],
  pixel: ["像素风", "Pixel", "#7443b4", "#ffdd79", "#f3eeff", "#17152e", 0, 3],
  y2k: ["Y2K", "Y2K", "#852379", "#ffc1f5", "#faedfc", "#24142e", 20, 3],
  "hand-drawn": [
    "手绘风",
    "Hand-drawn",
    "#754421",
    "#ffd6a5",
    "#f9f4e9",
    "#241e19",
    7,
    2,
  ],
  "dark-luxury": [
    "暗色奢华",
    "Dark luxury",
    "#785423",
    "#ecc587",
    "#f6f2ea",
    "#141311",
    4,
    4,
  ],
  bento: [
    "Bento 网格",
    "Bento",
    "#365b20",
    "#ceef82",
    "#f0f1eb",
    "#171b15",
    14,
    1,
  ],
  "neo-brutalism": [
    "新粗野主义",
    "Neo-brutalism",
    "#124abb",
    "#ffe177",
    "#fff6d9",
    "#1f1c28",
    4,
    4,
  ],
  swiss: [
    "瑞士风格",
    "Swiss",
    "#bb251a",
    "#ffab9c",
    "#f6f5f1",
    "#121212",
    0,
    0,
  ],
  editorial: [
    "杂志风",
    "Editorial",
    "#97391d",
    "#ffc1a3",
    "#f6f0e7",
    "#231b17",
    1,
    0,
  ],
};

type Values = Record<`--iquji-${string}`, string>;
type Overrides<T extends string> = Partial<Record<T, string>>;
type Palette<T extends string> = {
  readonly zh: string;
  readonly en: string;
  readonly color: string;
  readonly radius: number;
  readonly shadow: number;
  readonly light: Overrides<T>;
  readonly dark: Overrides<T>;
};

// 固定色值还需用于 Canvas、终端和对比度检查，因此在生成阶段完成混色。
function blend(base: string, ink: string, ratio: number) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) => {
        const a = Number.parseInt(base.slice(i, i + 2), 16);
        const b = Number.parseInt(ink.slice(i, i + 2), 16);
        return Math.round(a + (b - a) * ratio)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

function palette(id: IqujiThemePreset, dark: boolean): Values {
  // 默认预设直接使用基础令牌，避免预设和无属性页面产生差异。
  if (id === "iquji") return {};
  const [, , action, highlight, paper, night, radius] = profiles[id];
  const canvas = dark ? night : paper;
  const accent = dark ? highlight : action;
  const ink = dark ? blend(paper, "#ffffff", 0.4) : night;
  const soft = id === "neumorphism";
  const surface = soft ? canvas : blend(canvas, "#ffffff", dark ? 0.035 : 0.7);
  const raised = blend(canvas, "#ffffff", dark ? 0.065 : 0.92);
  const edge = blend(canvas, ink, dark ? 0.5 : 0.58);
  const values: Values = {
    "--iquji-color-canvas": canvas,
    "--iquji-color-surface": surface,
    "--iquji-color-surface-raised": raised,
    "--iquji-color-surface-muted": blend(canvas, ink, 0.025),
    "--iquji-color-surface-hover": blend(canvas, ink, 0.055),
    "--iquji-color-text": ink,
    "--iquji-color-muted": blend(canvas, ink, 0.78),
    "--iquji-color-subtle": blend(canvas, ink, 0.72),
    "--iquji-color-border": blend(canvas, ink, 0.105),
    "--iquji-color-border-strong": blend(canvas, ink, 0.22),
    "--iquji-color-control-border": edge,
    "--iquji-color-control-hover-border": blend(canvas, ink, 0.73),
    "--iquji-color-control-focus-border": accent,
    "--iquji-color-sidebar": night,
    "--iquji-color-sidebar-active": blend(night, highlight, 0.15),
    "--iquji-color-accent": accent,
    "--iquji-color-accent-strong": blend(accent, ink, 0.18),
    "--iquji-color-accent-soft": blend(surface, accent, dark ? 0.1 : 0.07),
    "--iquji-color-selection": accent + (dark ? "40" : "25"),
    "--iquji-color-action-primary": action,
    "--iquji-color-action-primary-hover": blend(action, night, 0.22),
    "--iquji-color-focus": accent,
    "--iquji-color-terminal-bg": night,
    "--iquji-color-terminal-text": paper,
    "--iquji-color-terminal-border": blend(night, paper, 0.24),
    "--iquji-color-terminal-cursor": highlight,
    "--iquji-color-terminal-selection": highlight + "45",
    "--iquji-radius-xs": Math.min(4, Math.round(radius * 0.5)) + "px",
    "--iquji-radius-sm": Math.round(radius * 0.75) + "px",
    "--iquji-radius-md": radius + "px",
    "--iquji-radius-lg": Math.round(radius * 1.3) + "px",
    "--iquji-radius-xl": Math.round(radius * 1.55) + "px",
    "--iquji-radius-2xl": Math.round(radius * 1.85) + "px",
  };
  const material = surfaceTreatment(id, dark, ink, highlight);
  const shadow = material["--iquji-control-shadow"];
  if (shadow) {
    values["--iquji-shadow-control"] = shadow;
    values["--iquji-shadow-surface"] = shadow;
    values["--iquji-shadow-raised"] = shadow;
  }
  return { ...values, ...material };
}

const serif =
  'Georgia, "Iowan Old Style", "Songti SC", "Noto Serif CJK SC", serif';
const round =
  'ui-rounded, "Arial Rounded MT Bold", "PingFang SC", system-ui, sans-serif';
function surfaceTreatment(
  id: IqujiThemePreset,
  dark: boolean,
  ink: string,
  highlight: string,
): Values {
  const rim = dark ? "#ffffff24" : "#ffffffd9";
  const shade = dark ? "#04060c78" : "#24315126";
  const outline = {
    "--iquji-color-border": ink,
    "--iquji-color-border-strong": ink,
    "--iquji-control-edge": ink,
    "--iquji-color-control-border": ink,
    "--iquji-border-width": "2px",
  };
  const sheet = {
    "--iquji-control-shadow": "none",
    "--iquji-control-pressed-shadow": "none",
    "--iquji-field-shadow": "none",
    "--iquji-font-weight-semibold": "650",
  };
  switch (id) {
    case "linear":
      return {
        ...sheet,
        "--iquji-tracking-title": "-0.02em",
        "--iquji-motion-control": "100ms",
        "--iquji-motion-overlay": "150ms",
        "--iquji-shadow-overlay": `0 2px 10px ${shade}`,
      };
    case "glassmorphism":
    case "liquid-glass": {
      const liquid = id === "liquid-glass";
      // 深色玻璃的高光会叠在透出的亮底上，边界需要额外的对比度余量。
      const opacity = (liquid ? 91 : 93) + (dark ? 3 : 0);
      const light = liquid ? "#98dbfe66" : "#f5c8764f";
      const tint = liquid ? "#bb94ff42" : "#e08c5033";
      return {
        "--iquji-canvas-image": `radial-gradient(ellipse at 8% 0%,${light},transparent 55%),radial-gradient(ellipse at 90% 20%,${tint},transparent 55%)`,
        "--iquji-appearance-surface": `color-mix(in srgb,var(--iquji-color-surface) ${opacity}%,transparent)`,
        "--iquji-appearance-surface-raised":
          `color-mix(in srgb,var(--iquji-color-surface-raised) ${dark ? 97 : 94}%,transparent)`,
        "--iquji-surface-backdrop-filter": liquid
          ? "blur(22px) saturate(1.5)"
          : "blur(16px) saturate(1.15)",
        "--iquji-surface-sheen": `linear-gradient(135deg,${dark ? "#ffffff08" : rim}, transparent 42%, ${liquid ? "#bb94ff12" : "#e08c500d"})`,
        "--iquji-control-sheen": liquid
          ? `linear-gradient(168deg,${dark ? "#ffffff0b" : "#ffffff29"},transparent 42%,#17418618 64%,${dark ? "#ffffff08" : "#ffffff21"})`
          : `linear-gradient(150deg,${dark ? "#ffffff0a" : "#ffffff16"},transparent 60%)`,
        "--iquji-control-shadow": liquid
          ? `inset 0 1px 1px ${rim},inset 0 -2px 3px #446aab52,0 5px 16px ${shade}`
          : `inset 0 1px 1px ${rim},0 2px 9px ${shade}`,
        "--iquji-field-shadow": `inset 0 1px 2px ${rim},0 1px 5px ${shade}`,
        "--iquji-ease-standard": "cubic-bezier(0.18,0.75,0.2,1)",
      };
    }
    case "aurora":
      return {
        "--iquji-canvas-image":
          "radial-gradient(ellipse at 20% 0%,#42dfb12b,transparent 48%),radial-gradient(ellipse at 92% 20%,#8a61fa28,transparent 48%)",
        "--iquji-control-sheen":
          "linear-gradient(117deg,#00506c33,transparent,#824ec84d)",
        "--iquji-surface-sheen":
          "linear-gradient(135deg,#54f2d20d,transparent 65%,#ab79ff18)",
        "--iquji-control-shadow": "0 3px 12px #167b8e29",
        "--iquji-motion-overlay": "240ms",
      };
    case "claymorphism":
      return {
        "--iquji-font-sans": round,
        "--iquji-font-weight-medium": "600",
        "--iquji-canvas-image":
          "linear-gradient(140deg,#ffb6c621,#bc9bfb20,#ffe1a220)",
        "--iquji-control-shadow": `inset 0 3px 5px #ffffff35,inset 0 -4px 6px #5b174333,0 5px 9px ${shade}`,
        "--iquji-field-shadow": `inset 0 3px 5px ${shade}, inset 0 -2px 2px ${rim}`,
        "--iquji-control-pressed-shadow": "inset 0 4px 8px #43033445",
        "--iquji-ease-standard": "cubic-bezier(0.24,0.92,0.34,1)",
      };
    case "neumorphism": {
      const softShadow = dark ? "#04071899" : "#7083a450";
      return {
        "--iquji-control-shadow": `6px 6px 12px ${softShadow},-6px -6px 12px ${rim}`,
        "--iquji-field-shadow": `inset 3px 3px 6px ${softShadow},inset -3px -3px 6px ${rim}`,
        "--iquji-control-pressed-shadow": "var(--iquji-field-shadow)",
        "--iquji-shadow-overlay": `8px 8px 30px ${softShadow},-4px -4px 18px ${rim}`,
      };
    }
    case "cyberpunk":
      return {
        "--iquji-font-heading": "var(--iquji-font-mono)",
        "--iquji-tracking-title": "0.035em",
        "--iquji-control-edge": dark ? highlight : "#006b73",
        "--iquji-canvas-image":
          "repeating-linear-gradient(0deg,#eb2da008 0 1px,transparent 1px 5px)",
        "--iquji-control-shadow": `2px 3px 0 ${dark ? "#28e7db" : "#00777c"}`,
        "--iquji-field-shadow": "2px 2px 0 #ff39a577",
        "--iquji-motion-control": "80ms",
      };
    case "pixel":
      return {
        ...outline,
        "--iquji-font-heading": "var(--iquji-font-mono)",
        "--iquji-font-sans":
          'ui-monospace,"SFMono-Regular",Consolas,"PingFang SC",monospace',
        "--iquji-tracking-title": "0.025em",
        "--iquji-control-shadow": `0 3px ${ink},3px 0 ${ink}`,
        "--iquji-control-sheen":
          "linear-gradient(to bottom,#ffffff21 0 3px,transparent 3px)",
        "--iquji-field-shadow": `inset 2px 2px ${shade}`,
        "--iquji-ease-standard": "steps(3,end)",
        "--iquji-motion-control": "90ms",
      };
    case "y2k":
      return {
        "--iquji-font-heading": round,
        "--iquji-tracking-title": "0.01em",
        "--iquji-canvas-image":
          "linear-gradient(125deg,#a4d9ff28,#fa9ae72a,#b0f4df25)",
        "--iquji-control-sheen":
          "linear-gradient(165deg,#ffffff24 5%,#f78fe018 39%,#31245121 48%,#79cff51c 68%,transparent)",
        "--iquji-surface-sheen":
          "linear-gradient(145deg,#faf6ff18,#faa4ee12,#6ceff41a)",
        "--iquji-control-shadow": `inset 0 2px 2px ${rim},inset 0 -2px 3px #64386c66,0 3px 8px #9047a32a`,
        "--iquji-field-shadow": "inset 0 2px 4px #6536752e",
      };
    case "hand-drawn":
      return {
        ...outline,
        "--iquji-font-heading":
          '"Bradley Hand","Kaiti SC","Comic Sans MS",cursive,serif',
        "--iquji-control-outline-radius": "57% 43% 54% 46% / 13% 20% 15% 16%",
        "--iquji-control-shadow": `2px 2px ${ink}`,
        "--iquji-canvas-image":
          "repeating-linear-gradient(0deg,#7846190b 0 1px,transparent 1px 32px)",
      };
    case "dark-luxury":
      return {
        "--iquji-font-heading": serif,
        "--iquji-tracking-title": "0.02em",
        "--iquji-appearance-border-strong": dark ? "#9d8056" : "#aa936e",
        "--iquji-control-edge": "#c6a671",
        "--iquji-control-sheen":
          "linear-gradient(125deg,#c8ae7d20,transparent 50%,#40210626)",
        "--iquji-control-shadow": `inset 0 1px 0 #efd6a52b,0 4px 10px ${shade}`,
        "--iquji-motion-overlay": "260ms",
      };
    case "bento":
      return {
        "--iquji-control-shadow": `0 1px 3px ${shade}`,
        "--iquji-surface-sheen":
          "linear-gradient(145deg,#aad45b0d,transparent 60%)",
        "--iquji-font-weight-medium": "600",
        "--iquji-radius-panel": "20px",
        "--iquji-shadow-raised": `0 2px 10px ${shade}`,
      };
    case "neo-brutalism":
      return {
        ...outline,
        "--iquji-font-weight-medium": "700",
        "--iquji-font-weight-bold": "850",
        "--iquji-control-shadow": `4px 4px 0 ${ink}`,
        "--iquji-field-shadow": `3px 3px 0 ${ink}`,
        "--iquji-control-pressed-shadow": `1px 1px 0 ${ink}`,
        "--iquji-shadow-overlay": `5px 5px 0 ${ink}`,
        "--iquji-shadow-modal": `7px 7px 0 ${ink}`,
        "--iquji-motion-control": "80ms",
      };
    case "swiss":
      return {
        ...sheet,
        "--iquji-font-heading": '"Helvetica Neue",Helvetica,Arial,sans-serif',
        "--iquji-font-weight-bold": "800",
        "--iquji-tracking-title": "-0.035em",
        "--iquji-appearance-border-strong": ink,
      };
    case "editorial":
      return {
        ...sheet,
        "--iquji-font-heading": serif,
        "--iquji-font-weight-bold": "600",
        "--iquji-line-height-body-md": "1.7",
        "--iquji-tracking-title": "-0.01em",
        "--iquji-appearance-border-strong": ink,
      };
    default:
      return {};
  }
}

export function createPresets<T extends string>() {
  const result = {} as Record<IqujiThemePreset, Palette<T>>;
  for (const id of IQUJI_THEME_PRESETS) {
    const [zh, en, color, , , , radius, shadow] = profiles[id];
    result[id] = {
      zh,
      en,
      color,
      radius,
      shadow,
      light: palette(id, false) as Overrides<T>,
      dark: palette(id, true) as Overrides<T>,
    };
  }
  return result;
}
