import type { CommunityPackage, ComponentPreviewId } from "./catalog";
import { patterns } from "./patterns";

export type Label = readonly [string, string];
export type Article = {
  id: string;
  title: Label;
  summary: Label;
  keywords: string;
};
export type Section = {
  title: Label;
  groups: { title: Label; pages: Article[] }[];
};
export type Directory = { version: string; sections: Section[] };
export const packageName = (id: CommunityPackage) =>
  `@iquji-community/web-${id === "appearance" ? "theme-appearance" : id}`;

export const packages: Record<CommunityPackage, readonly [Label, Label]> = {
  component: [
    ["组件与布局", "Components"],
    [
      "构建表单、数据表格和多栏工作台。",
      "Build forms, tables and workbenches.",
    ],
  ],
  theme: [
    ["主题", "Theme"],
    ["设置颜色、字体和控件大小。", "Set colors, type and control sizes."],
  ],
  appearance: [
    ["外观", "Appearance"],
    ["切换平面和磨砂效果。", "Choose flat or frosted surfaces."],
  ],
  icons: [
    ["图标", "Icons"],
    ["查找图标，设置尺寸和名称。", "Find and label icons."],
  ],
  motion: [
    ["动效", "Motion"],
    [
      "控制过渡效果，尊重用户的动效偏好。",
      "Use transitions that respect reduced motion.",
    ],
  ],
  editor: [
    ["编辑器", "Editor"],
    ["编辑代码、Markdown 和富文本。", "Edit code, Markdown and rich text."],
  ],
  terminal: [
    ["终端", "Terminal"],
    ["在网页里显示交互式终端。", "Embed an interactive terminal."],
  ],
  network: [
    ["网络请求", "Network"],
    [
      "发送 HTTP 请求，处理超时和错误。",
      "Handle HTTP requests, timeouts and errors.",
    ],
  ],
  query: [
    ["数据查询", "Query"],
    ["缓存请求结果，按需刷新和重试。", "Cache, refresh and retry queries."],
  ],
  i18n: [
    ["多语言", "Languages"],
    ["切换语言并在译文里插入动态值。", "Switch languages and format messages."],
  ],
};

export const componentGroups = [
  [
    ["常用操作", "Actions"],
    ["button", "icon-button", "button-link"],
  ],
  [
    ["表单输入", "Forms"],
    [
      "field",
      "input",
      "textarea",
      "checkbox",
      "radio",
      "switch",
      "segmented-control",
      "form-steps",
    ],
  ],
  [
    ["日期与选择", "Pickers"],
    [
      "select",
      "multi-select",
      "calendar",
      "date-picker",
      "color-picker",
      "emoji-picker",
    ],
  ],
  [
    ["导航", "Navigation"],
    ["tabs", "pagination", "navigation-rail", "settings-nav"],
  ],
  [
    ["数据展示", "Data display"],
    ["badge", "tag", "timeline", "account-card", "account-popover"],
  ],
  [
    ["树与表格", "Trees and tables"],
    ["tree", "tree-list", "data-table", "tree-table", "table-frame"],
  ],
  [
    ["消息反馈", "Feedback"],
    [
      "alert",
      "notification",
      "progress-bar",
      "loading-state",
      "empty-state",
      "skeleton",
      "async-state-frame",
      "tour",
    ],
  ],
  [
    ["弹窗与菜单", "Dialogs and menus"],
    [
      "dialog",
      "confirm-dialog",
      "form-dialog",
      "search-dialog",
      "drawer",
      "dropdown-menu",
      "popover",
      "tooltip",
      "overlay-scope",
    ],
  ],
  [
    ["页面布局", "Layout"],
    [
      "page-header",
      "app-shell",
      "panel",
      "scroll-area",
      "settings-layout",
      "settings-content",
      "settings-section",
      "settings-row",
      "settings-switch-row",
      "settings-select-row",
      "settings-action-row",
    ],
  ],
  [
    ["工作台", "Workbench"],
    [
      "workbench",
      "workbench-shell",
      "split-view",
      "document-tabs",
      "new-tab-page",
      "window-title-bar",
    ],
  ],
  [
    ["编辑器与终端", "Editors and terminals"],
    ["editor-presets", "terminal", "terminal-connection", "log-viewer"],
  ],
] as const satisfies readonly (readonly [
  Label,
  readonly ComponentPreviewId[],
])[];

export function directory(
  version: string,
  articles: Map<string, Article>,
): Directory {
  const claimed = new Set<string>();
  function group(zh: string, en: string, ids: string[]) {
    return {
      title: [zh, en] as Label,
      pages: ids.map((id) => {
        const page = articles.get(id);
        if (!page || claimed.has(id))
          throw Error(`Missing or duplicate navigation entry ${id}`);
        claimed.add(id);
        return page;
      }),
    };
  }
  const sections: Section[] = [
    {
      title: ["快速上手", "Get started"],
      groups: [
        group("开始使用", "Get started", [
          "start",
          "install",
          "first-page",
          "packages",
        ]),
      ],
    },
    {
      title: ["组件", "Components"],
      groups: [
        group("组件", "Components", ["components"]),
        ...componentGroups.map(([label, ids]) =>
          group(
            label[0],
            label[1],
            ids.map((id) => `example-${id}`),
          ),
        ),
      ],
    },
    {
      title: ["页面示例", "Examples"],
      groups: [
        group("页面示例", "Examples", [
          "patterns",
          ...Object.keys(patterns).map((id) => `pattern-${id}`),
        ]),
        group("完整示例", "Full examples", [
          "review-full",
          "review-page",
          "review-window",
        ]),
      ],
    },
    {
      title: ["主题与样式", "Styles"],
      groups: [
        group("设计基础", "Foundations", [
          "consumer",
          "color",
          "typography",
          "spacing",
          "sizing",
          "radius",
          "shadow",
          "example-icons-gallery",
          "example-motion-provider",
        ]),
        group("个性化设置", "Customization", [
          "example-theme-preferences",
          "density",
          "example-theme-appearance",
          "brand",
          "tokens",
        ]),
      ],
    },
    {
      title: ["开发参考", "Reference"],
      groups: [
        group("开发参考", "Reference", [
          "reference",
          "example-network-transport",
          "example-query-client",
          "example-i18n-provider",
          "workbench",
        ]),
        group("软件包与 API", "Packages and APIs", Object.keys(packages)),
        group("开发与维护", "Development", [
          "architecture",
          "ai",
          "tools",
          "quality",
          "migration",
        ]),
      ],
    },
  ];
  for (const id of articles.keys())
    if (!claimed.has(id)) throw Error(`Missing from directory ${id}`);
  return { version, sections };
}
