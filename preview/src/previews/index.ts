import {
  COMMUNITY_PACKAGES,
  type CommunityPackage,
  type ComponentPreview,
} from "../catalog";
import { appearancePreviews } from "./appearance";
import { basicPreviews } from "./basic";
import { desktopWorkbenchPreviews } from "./desktop-workbench";
import { editorPreviews } from "./editor";
import { feedbackPreviews } from "./feedback";
import { formPreviews } from "./forms";
import { i18nPreviews } from "./i18n";
import { iconPreviews } from "./icons";
import { layoutPreviews } from "./layout";
import { motionPreviews } from "./motion";
import { navigationPreviews } from "./navigation";
import { networkPreviews } from "./network";
import { notificationPreviews } from "./notifications";
import { overlayPreviews } from "./overlays";
import { queryPreviews } from "./query";
import { terminalPreviews } from "./terminal";
import { themePreviews } from "./theme";

import { treePreviews } from "./trees";

export const componentPreviews: readonly ComponentPreview[] = [
  ...appearancePreviews,
  ...basicPreviews,
  ...formPreviews,
  ...navigationPreviews,
  ...feedbackPreviews,
  ...notificationPreviews,
  ...overlayPreviews,
  ...layoutPreviews,
  ...desktopWorkbenchPreviews,
  ...editorPreviews,
  ...i18nPreviews,
  ...iconPreviews,
  ...motionPreviews,
  ...networkPreviews,
  ...terminalPreviews,
  ...queryPreviews,
  ...themePreviews,
  ...treePreviews,
];

const packageIds = new Set<CommunityPackage>(
  componentPreviews.map((preview) => preview.packageId ?? "component"),
);
export const missingCommunityPreviewPackages = COMMUNITY_PACKAGES.filter(
  (packageId) => !packageIds.has(packageId),
);

if (missingCommunityPreviewPackages.length > 0) {
  throw new Error(
    `缺少 Community 预览: ${missingCommunityPreviewPackages.join(", ")}`,
  );
}

export const previewModules: Record<string, readonly ComponentPreview[]> = {
  appearance: appearancePreviews,
  basic: basicPreviews,
  "desktop-workbench": desktopWorkbenchPreviews,
  editor: editorPreviews,
  feedback: feedbackPreviews,
  forms: formPreviews,
  i18n: i18nPreviews,
  icons: iconPreviews,
  layout: layoutPreviews,
  motion: motionPreviews,
  navigation: navigationPreviews,
  network: networkPreviews,
  notifications: notificationPreviews,
  overlays: overlayPreviews,
  query: queryPreviews,
  terminal: terminalPreviews,
  theme: themePreviews,
  trees: treePreviews,
};
