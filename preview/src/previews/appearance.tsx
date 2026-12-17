import {
  IqujiButton,
  IqujiField,
  IqujiInput,
  IqujiSwitch,
} from "@iquji-community/web-component";
import { useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

function AppearanceDemo() {
  const t = usePreviewText();
  const [saved, save] = useState(false);
  return (
    <form
      className="catalog-preview-stack"
      onChange={() => save(false)}
      onSubmit={(event) => {
        event.preventDefault();
        save(true);
      }}
    >
      <IqujiField label={t("文档标题", "Document title")}>
        <IqujiInput
          defaultValue={t("河岸漫步指南", "A guide to the riverside")}
          required
        />
      </IqujiField>
      <IqujiSwitch defaultChecked label={t("允许评论", "Allow comments")} />
      <div className="catalog-preview-grid">
        <IqujiButton type="submit">{t("保存更改", "Save changes")}</IqujiButton>
        <IqujiButton
          type="reset"
          onClick={() => save(false)}
          variant="secondary"
        >
          {t("重置", "Reset")}
        </IqujiButton>
        <span role="status">{saved ? t("已保存", "Saved") : ""}</span>
      </div>
    </form>
  );
}

export const appearancePreviews: readonly ComponentPreview[] = [
  {
    id: "theme-appearance",
    name: "主题外观",
    packageId: "appearance",
    packageName: "@iquji-community/web-theme-appearance",
    category: "外观",
    description: "打开右上角的外观面板，更换整站样式或调整控件细节。",
    keywords: "appearance flat frosted density compact standard spacious",
    render: () => <AppearanceDemo />,
  },
];
