import {
  IqujiOverlayProvider,
  IqujiOverlayScopeProvider,
} from "@iquji-community/web-component";
import { IqujiLocaleProvider } from "@iquji-community/web-i18n";
import { IqujiThemeScope } from "@iquji-community/web-theme";
import { useDark } from "@rspress/core/runtime";
import { lazy, type ReactNode, Suspense, useRef } from "react";
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import "@iquji-community/web-theme-appearance/flat.css";
import "@iquji-community/web-theme-appearance/frosted.css";
import "./styles/details.css";
import type { ComponentPreview, ComponentPreviewId } from "./catalog";
import { StyleSheet, useSkin } from "./theme/appearance-panel";

function group(load: () => Promise<readonly ComponentPreview[]>) {
  return lazy(async () => {
    const items = await load();
    return {
      default: ({ id }: { id: ComponentPreviewId }) => {
        const demo = items.find((item) => item.id === id);
        if (!demo) throw new Error(`Unknown example ${id}`);
        return demo.render();
      },
    };
  });
}

const groups = {
  appearance: group(
    async () => (await import("./previews/appearance")).appearancePreviews,
  ),
  basic: group(async () => (await import("./previews/basic")).basicPreviews),
  "desktop-workbench": group(
    async () =>
      (await import("./previews/desktop-workbench")).desktopWorkbenchPreviews,
  ),
  editor: group(async () => (await import("./previews/editor")).editorPreviews),
  feedback: group(
    async () => (await import("./previews/feedback")).feedbackPreviews,
  ),
  forms: group(async () => (await import("./previews/forms")).formPreviews),
  i18n: group(async () => (await import("./previews/i18n")).i18nPreviews),
  icons: group(async () => (await import("./previews/icons")).iconPreviews),
  layout: group(async () => (await import("./previews/layout")).layoutPreviews),
  motion: group(async () => (await import("./previews/motion")).motionPreviews),
  navigation: group(
    async () => (await import("./previews/navigation")).navigationPreviews,
  ),
  network: group(
    async () => (await import("./previews/network")).networkPreviews,
  ),
  notifications: group(
    async () => (await import("./previews/notifications")).notificationPreviews,
  ),
  overlays: group(
    async () => (await import("./previews/overlays")).overlayPreviews,
  ),
  query: group(async () => (await import("./previews/query")).queryPreviews),
  terminal: group(
    async () => (await import("./previews/terminal")).terminalPreviews,
  ),
  trees: group(async () => (await import("./previews/trees")).treePreviews),
  theme: group(async () => (await import("./previews/theme")).themePreviews),
};
export type PreviewGroup = keyof typeof groups;

export function ExampleScope({
  children,
  language,
  full = false,
}: {
  children: ReactNode;
  language: "en" | "zh";
  full?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const skin = useSkin();
  const locale = language === "en" ? "en-US" : "zh-CN";
  return (
    <IqujiThemeScope
      ref={host}
      defaultMode={useDark() ? "dark" : "light"}
      density={skin.density}
      preset={skin.preset}
      className={full ? "review-example" : "catalog-preview"}
    >
      {full && <StyleSheet />}
      <IqujiLocaleProvider
        key={locale}
        initialLocale={locale}
        detectBrowser={false}
        catalogs={{ "en-US": {}, "zh-CN": {} }}
      >
        <IqujiOverlayScopeProvider container={host}>
          <IqujiOverlayProvider>{children}</IqujiOverlayProvider>
        </IqujiOverlayScopeProvider>
      </IqujiLocaleProvider>
    </IqujiThemeScope>
  );
}

export default function LiveExample({
  id,
  group,
  language,
}: {
  id: ComponentPreviewId;
  group: PreviewGroup;
  language: "en" | "zh";
}) {
  const Demo = groups[group];
  return (
    <ExampleScope language={language}>
      <Suspense>
        <Demo id={id} />
      </Suspense>
    </ExampleScope>
  );
}
