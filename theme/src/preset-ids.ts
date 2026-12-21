/** 稳定的主题标识。持久化时只保存标识，展示名称由使用方按语言选择。 */
export const IQUJI_THEME_PRESETS = [
  "iquji",
  "linear",
  "glassmorphism",
  "liquid-glass",
  "aurora",
  "claymorphism",
  "neumorphism",
  "cyberpunk",
  "pixel",
  "y2k",
  "hand-drawn",
  "dark-luxury",
  "bento",
  "neo-brutalism",
  "swiss",
  "editorial",
] as const;

export type IqujiThemePreset = (typeof IQUJI_THEME_PRESETS)[number];

export function parseIqujiThemePreset(
  value: unknown,
): IqujiThemePreset | undefined {
  return IQUJI_THEME_PRESETS.find((id) => id === value);
}
