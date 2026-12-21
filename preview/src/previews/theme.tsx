import {
  IqujiField,
  IqujiInput,
  IqujiSegmentedControl,
  IqujiSelect,
  IqujiSwitch,
} from "@iquji-community/web-component";
import {
  createIqujiThemePrepaintScript,
  IQUJI_THEME_MODES,
  IQUJI_THEME_PRESETS,
  IqujiThemePrepaintScript,
  IqujiThemeProvider,
  parseIqujiDensity,
  parseIqujiThemeMode,
  parseIqujiThemePreset,
  resolveIqujiThemeMode,
  useIqujiTheme,
} from "@iquji-community/web-theme";

import { IQUJI_TOKENS } from "@iquji-community/web-theme/tokens";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

function ThemeDemo() {
  const text = usePreviewText();
  const {
    preset,
    setPreset,
    mode,
    resolvedTheme,
    setDensity,
    setMode,
    density,
  } = useIqujiTheme();
  const modes = {
    light: text("浅色", "Light"),
    dark: text("深色", "Dark"),
    system: text("跟随系统", "System"),
  };
  const densities = {
    standard: text("标准", "Standard"),
    compact: text("紧凑", "Compact"),
    spacious: text("宽松", "Spacious"),
  };
  return (
    <div className="catalog-preview-stack theme-demo">
      <IqujiField label={text("风格", "Style")}>
        <IqujiSelect
          value={preset}
          onValueChange={(value) =>
            setPreset(parseIqujiThemePreset(value) ?? "iquji")
          }
          options={IQUJI_THEME_PRESETS.map((value) => {
            const profile = IQUJI_TOKENS.presets[value];
            return { value, label: text(profile.zh, profile.en) };
          })}
        />
      </IqujiField>
      <strong>{text("主题", "Theme")}</strong>
      <IqujiSegmentedControl
        label={text("主题", "Theme")}
        options={IQUJI_THEME_MODES.map((value) => ({
          value,
          label: modes[value],
        }))}
        value={mode}
        onChange={(value) => setMode(parseIqujiThemeMode(value) ?? "system")}
      />
      <strong>{text("显示密度", "Density")}</strong>
      <IqujiSegmentedControl
        label={text("显示密度", "Density")}
        options={Object.entries(densities).map(([value, label]) => ({
          value,
          label,
        }))}
        value={density}
        onChange={(value) => setDensity(parseIqujiDensity(value) ?? "standard")}
      />
      <hr />
      <IqujiInput
        aria-label={text("文档名称", "Document name")}
        defaultValue={text("设计指南", "Design guide")}
      />
      <IqujiSwitch
        label={text("显示最近打开的文档", "Show recent documents")}
        defaultChecked
      />
      <span className="catalog-preview-copy" role="status">
        {text(
          `当前示例使用${modes[resolvedTheme]}主题和${densities[density]}间距。`,
          `This preview uses the ${modes[resolvedTheme]} theme and ${densities[density]} spacing.`,
        )}
      </span>
    </div>
  );
}

// Render only in the document head of a server-rendered application.
export function ThemeDocument({ dark }: { dark: boolean }) {
  const mode = resolveIqujiThemeMode("system", dark);
  return (
    <html lang="en" data-theme={mode}>
      <head>
        <IqujiThemePrepaintScript defaultMode="system" />
      </head>
      <body>
        <IqujiThemeProvider defaultMode="system">
          <ThemeDemo />
        </IqujiThemeProvider>
      </body>
    </html>
  );
}
export function themeScriptForStaticSite() {
  return createIqujiThemePrepaintScript({ defaultMode: "system" });
}

export const themePreviews: readonly ComponentPreview[] = [
  {
    id: "theme-preferences",
    name: "主题与显示密度",
    packageId: "theme",
    packageName: "@iquji-community/web-theme",
    category: "主题",
    description: "选择主题并调整示例中控件的间距。",
    keywords: "theme dark light system prepaint density",
    render: () => <ThemeDemo />,
  },
];
