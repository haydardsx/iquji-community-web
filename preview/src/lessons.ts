import type { Label } from "./navigation";

export const lessons: Record<string, [Label, Label, string?, string?]> = {
  start: [
    ["项目介绍", "Introduction"],
    [
      "Community Web 提供构建 React 页面所需的控件和工具。你可以先试用一个按钮，再把它放进表单、设置页或工作台。",
      "Community Web provides React controls and tools for building pages. Start with one button, then use it in a form, settings page or workbench.",
    ],
  ],
  install: [
    ["安装", "Installation"],
    [
      "在已有的 React 19 项目中安装组件和主题。图标由组件包引入，表格需要额外安装 TanStack Table。",
      "Add components and themes to a React 19 project. Components include icons. Install TanStack Table separately for data tables.",
    ],
    "sh",
    "npm install @iquji-community/web-component @iquji-community/web-theme\n# DataTable / TreeTable\nnpm install @tanstack/react-table@8",
  ],
  "first-page": [
    ["创建第一个页面", "Build your first page"],
    [
      "把下面的组件放进 App.tsx。填写标题并保存，试试留空时的提示。",
      "Paste this component into App.tsx. Save a title, then try submitting an empty field.",
    ],
    "tsx",
    `import { useState } from "react";
import { IqujiButton, IqujiInput } from "@iquji-community/web-component";
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";

export default function App() {
  const [title, save] = useState("");
  return (
    <form onSubmit={event => {
      event.preventDefault();
      save(String(new FormData(event.currentTarget).get("title")));
    }}>
      <label>Title <IqujiInput name="title" required /></label>
      <IqujiButton type="submit">Save</IqujiButton>
      <output>{title}</output>
    </form>
  );
}`,
  ],
  packages: [
    ["选择软件包", "Choose packages"],
    [
      "普通页面从组件和主题开始。需要编辑文档、显示终端或缓存查询时，再添加对应的软件包。",
      "Start with components and themes. Add a package when you need editing, a terminal or a query cache.",
    ],
  ],
  components: [
    ["全部组件", "All components"],
    [
      "选择一个组件试用，查看示例代码和可配置的属性。也可以用中文、英文或 API 名称搜索。",
      "Pick a component to try it and explore the code and props. Search by English, Chinese or API name.",
    ],
  ],
  color: [
    ["颜色", "Color"],
    [
      "页面用浅色背景区分区域。品牌红 #8c1c21 留给主要操作和当前选择。用文字说明成功或错误，方便辨认。",
      "Use a quiet background to separate regions. Reserve #8c1c21 for the main action and selection. Pair success and error colors with text.",
    ],
    "css",
    "article {\n  background: var(--iquji-color-surface);\n  color: var(--iquji-color-text);\n}",
  ],
  typography: [
    ["字体", "Typography"],
    [
      "正文用 16px 字号和约 27px 行高。长段落每行约 40 个汉字。把文件路径和代码设为等宽字体，便于逐字核对。",
      "Set reading text at 16px with about 27px line height. Keep lines around 70 characters. Use monospace for paths and code.",
    ],
    "css",
    "article p {\n  font: var(--iquji-font-size-body-lg)/1.7 var(--iquji-font-sans);\n  max-inline-size: 40em;\n}",
  ],
  spacing: [
    ["间距", "Spacing"],
    [
      "标签与输入框之间留 8px，相邻字段之间留 16px。分组之间增加到 24px，让读者看出哪些设置相关。",
      "Leave 8px between a label and its input, 16px between fields and 24px between groups to show which settings belong together.",
    ],
    "css",
    "form { display: grid; gap: var(--iquji-space-4); }\nlabel { display: grid; gap: var(--iquji-space-2); }",
  ],
  sizing: [
    ["尺寸", "Sizing"],
    [
      "同一行的输入框和按钮按控件高度对齐。长文本可以换行，窄屏下让按钮移到下一行。",
      "Align controls sharing a row. Allow long text to wrap and let actions move to a new line on smaller screens.",
    ],
    "css",
    ".actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: var(--iquji-space-2);\n}",
  ],
  radius: [
    ["圆角", "Corner radius"],
    [
      "按钮和输入框默认使用 8px 圆角。自定义控件引用同一个圆角变量，切换到平面外观时就能一起改变。",
      "Buttons and inputs use an 8px radius. Reference the same variable in custom controls to follow flat appearance changes.",
    ],
    "css",
    ".filter { border-radius: var(--iquji-radius-control); }",
  ],
  shadow: [
    ["阴影", "Shadows"],
    [
      "菜单和弹窗会遮挡页面内容，用阴影标明它们的位置。相邻的正文区域使用间距或细分隔线即可。",
      "Shadows show where a menu or dialog floats above content. Separate adjacent sections with spacing or a fine divider.",
    ],
    "css",
    ".floating-menu { box-shadow: var(--iquji-shadow-modal); }",
  ],
  density: [
    ["显示密度", "Density"],
    [
      "标准控件高 44px。表格操作多时可选 36px 的紧凑模式。触屏操作可选 52px 的宽松模式。把设置限定在需要调整的区域。",
      "Controls are 44px tall by default. Choose compact (36px) for crowded tables or spacious (52px) for touch. Apply the change locally.",
    ],
    "tsx",
    'import { IqujiThemeScope } from "@iquji-community/web-theme";\nimport { IqujiButton } from "@iquji-community/web-component";\n\n<IqujiThemeScope density="spacious">\n  <IqujiButton>Save</IqujiButton>\n</IqujiThemeScope>',
  ],
  brand: [
    ["品牌定制", "Brand colors"],
    [
      "把品牌颜色限定在需要的区域。浅色和深色下分别检查正文、悬停、选中和键盘焦点，确保文字始终清晰可读。",
      "Scope the brand to the intended region. Check text, hover, selection and keyboard focus in both light and dark themes.",
    ],
    "css",
    ".ocean {\n  --iquji-color-action-primary: #125c75;\n  --iquji-color-action-primary-hover: #10465b;\n}",
  ],
  reference: [
    ["软件包与 API", "Packages and APIs"],
    [
      "按软件包查找导入路径和示例。每个包的 design.json 记录当前安装版本支持的接口和使用指南。",
      "Look up imports and examples by package. Each package includes a design.json listing APIs and guides for the installed version.",
    ],
  ],
  ai: [
    ["使用 AI 辅助开发", "Develop with AI"],
    [
      "让助手先读取项目实际安装的版本，按要完成的任务选择组件。再用浏览器逐项检查键盘操作、窄屏和主题切换。",
      "Ask the assistant to read the installed version and choose components for the task. Check the result with a keyboard, a narrow viewport and both themes.",
    ],
    "js",
    'import { readFile } from "node:fs/promises";\nconst url = import.meta.resolve("@iquji-community/web-component/design.json");\nconst design = JSON.parse(await readFile(new URL(url), "utf8"));\nconsole.log(design.version, design.guidelines);',
  ],
};
export const guideIntro: Record<string, Label> = {
  consumer: [
    "从读者要完成的操作出发，安排标题、内容和按钮。",
    "Arrange headings, content and actions around the task.",
  ],
  tokens: [
    "按用途查找 CSS 变量及其默认值。",
    "Look up CSS variables and defaults by purpose.",
  ],
  patterns: [
    "用同一组文档试用 11 种页面。",
    "Try 11 pages with the same documents.",
  ],
  workbench: [
    "组合导航、分栏、文档标签和窗口标题栏。",
    "Combine navigation, panes, tabs and a title bar.",
  ],
  architecture: [
    "了解各个软件包如何分工和复用组件。",
    "Find where components live and how packages depend on each other.",
  ],
  quality: [
    "在本地检查改动并提交贡献。",
    "Check changes locally and prepare a contribution.",
  ],
  tools: ["了解如何审查布局和可访问性。", "Review layouts and accessibility."],
  migration: [
    "查找旧接口的新名称和导入路径。",
    "Find renamed APIs and updated imports.",
  ],
};
