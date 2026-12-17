import type { ReactNode } from "react";

export const CATEGORIES = [
  "基础",
  "表单",
  "导航",
  "反馈",
  "浮层",
  "布局与桌面",
  "编辑器",
  "国际化",
  "图标",
  "动效",
  "网络",
  "查询",
  "主题",
  "外观",
] as const;

export type ComponentCategory = (typeof CATEGORIES)[number];

export const COMMUNITY_PACKAGES = [
  "component",
  "editor",
  "i18n",
  "icons",
  "motion",
  "network",
  "query",
  "terminal",
  "theme",
  "appearance",
] as const;

export type CommunityPackage = (typeof COMMUNITY_PACKAGES)[number];

export type CommunityPreviewCoverage = Readonly<
  Record<CommunityPackage, Readonly<Record<string, readonly string[]>>>
>;

const COMPONENT_PREVIEW_IDS = [
  "button",
  "icon-button",
  "button-link",
  "panel",
  "empty-state",
  "loading-state",
  "app-shell",
  "field",
  "input",
  "textarea",
  "select",
  "multi-select",
  "checkbox",
  "radio",
  "switch",
  "segmented-control",
  "calendar",
  "date-picker",
  "color-picker",
  "emoji-picker",
  "tree",
  "tree-list",
  "tree-table",
  "data-table",
  "tabs",
  "pagination",
  "form-steps",
  "settings-nav",
  "badge",
  "tag",
  "alert",
  "notification",
  "progress-bar",
  "timeline",
  "skeleton",
  "async-state-frame",
  "log-viewer",
  "tooltip",
  "popover",
  "tour",
  "dropdown-menu",
  "dialog",
  "drawer",
  "confirm-dialog",
  "form-dialog",
  "search-dialog",
  "overlay-scope",
  "page-header",
  "table-frame",
  "scroll-area",
  "split-view",
  "settings-layout",
  "settings-content",
  "settings-section",
  "settings-row",
  "settings-switch-row",
  "settings-select-row",
  "settings-action-row",
  "workbench-shell",
  "window-title-bar",
  "document-tabs",
  "workbench",
  "new-tab-page",
  "navigation-rail",
  "account-card",
  "account-popover",
] as const;

const previewCoverage = {
  component: {
    ".": COMPONENT_PREVIEW_IDS,
    "./core.css": ["button"],
    "./log-viewer": ["log-viewer"],
    "./log-viewer.css": ["log-viewer"],
    "./data-table": ["data-table", "tree-table"],
    "./data-table.css": ["data-table", "tree-table"],
    "./window": ["window-title-bar"],
    "./window.css": ["window-title-bar"],
    "./workbench": ["workbench"],
    "./workbench.css": ["workbench"],
    "./layouts": ["app-shell"],
    "./layouts.css": ["app-shell"],
    "./patterns": ["page-header"],
    "./patterns.css": ["page-header"],
    "./styles.css": COMPONENT_PREVIEW_IDS,
  },
  editor: {
    ".": ["editor-presets"],
    "./text": ["editor-presets"],
    "./rich-text": ["editor-presets"],
    "./styles.css": ["editor-presets"],
  },
  i18n: { ".": ["i18n-provider"] },
  icons: { ".": ["icons-gallery"] },
  motion: { ".": ["motion-provider"] },
  network: {
    ".": ["network-transport"],
  },
  query: { ".": ["query-client"] },
  terminal: {
    "./transport": ["terminal-connection"],
    ".": ["terminal"],
    "./styles.css": ["terminal"],
  },
  theme: {
    ".": ["theme-preferences"],
    "./tokens": ["theme-preferences"],
    "./tokens.css": ["theme-preferences"],
  },
  appearance: {
    "./flat.css": ["theme-appearance"],
    "./frosted.css": ["theme-appearance"],
  },
} as const satisfies CommunityPreviewCoverage;

export const COMMUNITY_PREVIEW_COVERAGE: CommunityPreviewCoverage =
  previewCoverage;

type PreviewIds<T> =
  T extends Readonly<Record<string, readonly (infer Id extends string)[]>>
    ? Id
    : never;

export type ComponentPreviewId = PreviewIds<
  (typeof previewCoverage)[CommunityPackage]
>;

export type ComponentPreview = {
  id: ComponentPreviewId;
  name: string;
  category: ComponentCategory;
  packageId?: CommunityPackage;
  packageName?: string;
  description: string;
  keywords: string;
  render: () => ReactNode;
};
