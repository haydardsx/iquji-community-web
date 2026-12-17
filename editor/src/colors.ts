export const IQUJI_EDITOR_HIGHLIGHT_COLORS = [
  "yellow",
  "green",
  "blue",
  "purple",
  "pink",
] as const;
export type IqujiEditorHighlightPreset =
  (typeof IQUJI_EDITOR_HIGHLIGHT_COLORS)[number];
export type IqujiEditorColor = `#${string}`;
export type IqujiEditorHighlightColor =
  | IqujiEditorHighlightPreset
  | IqujiEditorColor;
export const highlightDefaults: Record<
  IqujiEditorHighlightPreset,
  IqujiEditorColor
> = {
  yellow: "#fef08a",
  green: "#bbf7d0",
  blue: "#bfdbfe",
  purple: "#ddd6fe",
  pink: "#fbcfe8",
};
export const IQUJI_EDITOR_HIGHLIGHT_PALETTE = Object.fromEntries(
  IQUJI_EDITOR_HIGHLIGHT_COLORS.map((name) => [
    name,
    `var(--iquji-color-highlight-${name}, ${highlightDefaults[name]})`,
  ]),
) as Readonly<Record<IqujiEditorHighlightPreset, string>>;
export const IQUJI_EDITOR_TEXT_PALETTE = [
  "#171717",
  "#525252",
  "#b91c1c",
  "#c2410c",
  "#a16207",
  "#15803d",
  "#0e7490",
  "#1d4ed8",
  "#7e22ce",
  "#be185d",
] as const;
export const isIqujiEditorColor = (value: unknown): value is IqujiEditorColor =>
  typeof value === "string" && /^#[0-9a-f]{6}$/iu.test(value);
export const isIqujiEditorHighlightColor = (
  value: unknown,
): value is IqujiEditorHighlightColor =>
  isIqujiEditorColor(value) ||
  IQUJI_EDITOR_HIGHLIGHT_COLORS.includes(value as IqujiEditorHighlightPreset);
export const getIqujiEditorHighlightCss = (
  value: IqujiEditorHighlightColor,
): string =>
  isIqujiEditorColor(value) ? value : IQUJI_EDITOR_HIGHLIGHT_PALETTE[value];
