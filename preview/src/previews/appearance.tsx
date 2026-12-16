import { IqujiButton } from "@iquji-community/web-component";
import { useIqujiTheme } from "@iquji-community/web-theme";
import { useEffect, useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

function AppearanceDemo() {
  const text = usePreviewText();
  const { density, setDensity } = useIqujiTheme();
  const [appearance, selectAppearance] = useState<"flat" | "frosted">(
    "frosted",
  );
  useEffect(() => {
    const root = document.documentElement;
    const previousAppearance = root.dataset.appearance;
    root.dataset.appearance = appearance;
    return () => {
      if (previousAppearance === undefined) delete root.dataset.appearance;
      else root.dataset.appearance = previousAppearance;
    };
  }, [appearance]);

  return (
    <div className="catalog-preview-stack">
      <div className="catalog-preview-grid">
        <IqujiButton
          aria-pressed={appearance === "flat"}
          onClick={() => selectAppearance("flat")}
          variant="secondary"
        >
          {text("平面", "Flat")}
        </IqujiButton>
        <IqujiButton
          aria-pressed={appearance === "frosted"}
          onClick={() => selectAppearance("frosted")}
          variant="secondary"
        >
          {text("磨砂", "Frosted")}
        </IqujiButton>
      </div>
      <div className="catalog-preview-grid">
        <IqujiButton
          aria-pressed={density === "compact"}
          onClick={() => setDensity("compact")}
          variant="ghost"
        >
          {text("紧凑", "Compact")}
        </IqujiButton>
        <IqujiButton
          aria-pressed={density === "standard"}
          onClick={() => setDensity("standard")}
          variant="ghost"
        >
          {text("标准", "Standard")}
        </IqujiButton>
        <IqujiButton
          aria-pressed={density === "spacious"}
          onClick={() => setDensity("spacious")}
          variant="ghost"
        >
          {text("宽松", "Spacious")}
        </IqujiButton>
      </div>
      <section
        style={{
          background: "var(--iquji-appearance-surface-raised)",
          border: "1px solid var(--iquji-appearance-border)",
          borderRadius: "var(--iquji-radius-panel)",
          boxShadow: "var(--iquji-shadow-raised)",
          padding: "var(--iquji-density-space-4)",
          backdropFilter: "var(--iquji-surface-backdrop-filter)",
        }}
      >
        <strong>{text("界面样例", "Sample panel")}</strong>
        <p className="catalog-preview-copy">
          {text(
            "切换外观会改变圆角和阴影。调整密度会改变按钮高度和面板内边距。",
            "Appearance changes corners and shadows. Density changes button height and panel padding.",
          )}
        </p>
      </section>
    </div>
  );
}

export const appearancePreviews: readonly ComponentPreview[] = [
  {
    id: "theme-appearance",
    name: "主题外观",
    packageId: "appearance",
    packageName: "@iquji-community/web-theme-appearance",
    category: "外观",
    description: "组合平面或磨砂视觉预设，并独立调整界面密度。",
    keywords: "appearance flat frosted density compact standard spacious",
    render: () => <AppearanceDemo />,
  },
];
