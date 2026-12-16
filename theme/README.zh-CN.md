# @iquji-community/web-theme

[English](README.md)

提供 CSS 主题变量和 React 主题上下文，支持浅色、深色和跟随系统。

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-theme
```

```tsx
import "@iquji-community/web-theme/tokens.css";
import { IqujiThemeProvider } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Theme({ children }: { children: ReactNode }) {
  return <IqujiThemeProvider defaultMode="system">{children}</IqujiThemeProvider>;
}
```

## 令牌

`@iquji-community/web-theme/tokens.css` 是 Community Web 视觉体系的唯一来源。请在组件、编辑器和终端样式表之前引入一次。这些样式表会消费这些令牌，因此覆盖令牌即可同步改变所有使用它的界面。

| 分组 | 代表令牌 |
| --- | --- |
| 表面 | `--iquji-color-canvas`、`--iquji-color-surface`、`--iquji-color-surface-raised`、`--iquji-color-surface-muted`、`--iquji-color-surface-hover`、`--iquji-color-overlay`，以及 `--iquji-appearance-surface-*` 语义别名 |
| 文字与边框 | `--iquji-color-text`、`--iquji-color-muted`、`--iquji-color-subtle`、`--iquji-color-inverse-text`、`--iquji-color-border`、`--iquji-color-border-strong`、`--iquji-color-control-border`、`--iquji-color-control-hover-border`、`--iquji-color-control-focus-border`、`--iquji-control-focus-shadow` |
| 强调与操作 | `--iquji-color-accent`、`--iquji-color-accent-strong`、`--iquji-color-accent-contrast`、`--iquji-color-accent-soft`、`--iquji-color-action-primary`、`--iquji-color-action-primary-hover`、`--iquji-color-action-danger`、`--iquji-color-action-danger-hover`、`--iquji-color-action-contrast` |
| 状态与禁用 | `--iquji-color-neutral-{fill,text}`、`--iquji-color-{info,positive,warning,critical}-{fill,text,border}`、`--iquji-color-disabled-{fill,text}` |
| 选区、高亮与终端 | `--iquji-color-selection`、`--iquji-color-highlight-{yellow,green,blue,purple,pink}`、`--iquji-color-terminal-{bg,text,border,cursor,selection}` |
| 字体排印 | `--iquji-font-sans`、`--iquji-font-mono`、`--iquji-font-size-{micro,caption,body-sm,body-md,body-lg,title-sm,title-md,title-lg,display-sm..display-2xl}`、`--iquji-line-height-*`、`--iquji-font-weight-{regular,medium,semibold,bold}` |
| 间距与控件高度 | `--iquji-space-0-5` … `--iquji-space-16`（4px 基准，含 2px 半档）、`--iquji-density-space-*`、`--iquji-density-control-height*`、控件内边距、分组和区块间距、表格行高与导航行高 |
| 圆角 | `--iquji-radius-{xs,sm,md,lg,xl,2xl,pill,circle}`，以及角色别名 `--iquji-radius-control`（8px）、`--iquji-radius-panel`（12px）、`--iquji-radius-overlay`（16px） |
| 海拔与层级 | `--iquji-shadow-{surface,control,raised,overlay,modal,edge-start,edge-end}`、`--iquji-z-{content,sticky,shell,chrome,skip-link,window,popover,toast}`、`--iquji-blur-{sm,md,lg,xl}` |
| 动效与焦点 | `--iquji-motion-{control,overlay,route}`、`--iquji-ease-{standard,enter,exit}`、`--iquji-focus-ring` |

浅色值定义在 `:root` 上。深色覆盖定义在 `:root[data-theme="dark"]`，以及 `@media (prefers-color-scheme: dark)` 下的 `:root:not([data-theme])`；两个深色块定义相同的令牌名。操作色和终端色在浅色与深色模式下保持同一组值；禁用控件在两种模式下都保留浅灰底色，禁用文字会针对深色模式略微调整。在 `prefers-reduced-motion: reduce` 下，动效时长会收缩为 `0.01ms`。

基础主题只提供语义令牌与中性默认外观。平面和磨砂是独立的可选 CSS 扩展，按需安装和导入。若应用不需要预设，可只安装本包并覆盖语义令牌。

本包测试会校验公开令牌组是否存在、正文、状态、强调与操作配色在两种主题下是否保持至少 4.5:1 对比度，以及显式深色块与系统深色块是否提供同一组令牌。

## 主题模式

- `light`（默认）：`:root` 提供浅色值并设置 `color-scheme: light`。
- `dark`：在 `<html>` 上设置 `data-theme="dark"`；主题上下文在解析结果为深色时会自动写入该属性。
- `system`：`IqujiThemeProvider` 解析 `prefers-color-scheme: dark`，并在挂载期间跟随系统变化。未使用主题上下文时，如果 `<html>` 上没有 `data-theme`，`tokens.css` 也会通过 `@media (prefers-color-scheme: dark)` 应用深色值。

`IqujiThemeProvider` 接受 `defaultMode`（`"light"`、`"dark"` 或 `"system"`，默认 `"system"`）、`density`（`"compact"`、`"standard"` 或 `"spacious"`，默认 `"standard"`）、可选的 `storageKey` 和可选的 `densityStorageKey`。两个存储键由应用自行命名并分别持久化主题模式和密度。它会把解析后的主题写入 `data-theme`、把密度写入 `data-density`，并设置 `<html>` 的 `colorScheme`。`useIqujiTheme()` 返回 `{ mode, resolvedTheme, density, setMode, setDensity }`。

为避免服务端渲染或代码分割应用在首帧闪烁，请在文档 `head` 中、样式表和应用脚本之前渲染 `IqujiThemePrepaintScript`（或使用 `createThemePrepaintScript`），并传入与主题上下文相同的 `defaultMode`、`density`、`storageKey` 和 `densityStorageKey`。如果内容安全策略要求，请传入 `nonce`。

## 密度

在 `IqujiThemeProvider` 上设置 `density="compact"`、`"standard"` 或 `"spacious"`，或在 `<html>` 上设置相应的 `data-density`，会一次性切换空间刻度、控件内边距、控件高度、表格行高和导航行高。标准模式使用 44px 控件与 44px 表格和导航行高；紧凑模式使用 36px，宽松模式使用 52px。`setDensity()` 可在运行时切换，并可通过 `densityStorageKey` 记住选择。消费密度令牌的组件会同步更新；桌面工作台可针对内部区域继续覆盖个别尺寸。

如需可选外观扩展，可安装 `@iquji-community/web-theme-appearance`，并在应用样式入口中组合导入。基础主题仍可单独使用。

```sh
npm install @iquji-community/web-theme @iquji-community/web-theme-appearance
```

```ts
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-theme-appearance/frosted.css";

document.documentElement.dataset.appearance = "frosted";
```

需要平面外观时导入 `@iquji-community/web-theme-appearance/flat.css`，并设置 `data-appearance="flat"`。不导入外观扩展时，应用可直接覆盖 `--iquji-appearance-*`、圆角、阴影和模糊令牌。

## 覆盖令牌

请先引入 `tokens.css`，再在自己的样式表中声明覆盖。可以在 `:root` 上覆盖以作用于整个应用，也可以在局部容器上覆盖以限定主题范围。下面的示例调整了强调色、控件圆角、基础间距档和正文字号：

```css
/* 应用级：覆盖浅色默认值。 */
:root {
  --iquji-color-accent: #2f6feb;
  --iquji-color-accent-contrast: #ffffff;
  --iquji-radius-control: 6px;
  --iquji-space-4: 12px;
  --iquji-font-size-body-md: 15px;
}

/* 深色块的优先级高于普通 :root 规则，因此也要补充深色值。 */
:root[data-theme="dark"] {
  --iquji-color-accent: #7aa7ff;
}

/* 局部容器：后代元素在浅色和深色下都会继承这些值。 */
.brand-scope {
  --iquji-color-accent: #2f6feb;
  --iquji-color-accent-contrast: #ffffff;
  --iquji-radius-control: 6px;
  --iquji-space-4: 12px;
  --iquji-font-size-body-md: 15px;
}
```

- `:root[data-theme="dark"]`（以及系统模式的深色块）优先级高于普通 `:root` 覆盖，因此需要在深色模式下生效的应用级覆盖还要声明深色值，或者改用局部容器。通过主题上下文或显式设置 `data-theme`，可以让深色覆盖的结果更确定。
- 圆角别名（`--iquji-radius-control`、`--iquji-radius-panel`、`--iquji-radius-overlay`）在声明它们的 `:root` 处完成解析。在 `:root` 上覆盖 `--iquji-radius-md` 也会同步更新 `--iquji-radius-control`；在局部容器中则必须直接覆盖别名，因为继承下来的别名已经解析完成。
- 修改 `--iquji-color-accent` 或操作色时，请同时更新对应的对比色令牌（`--iquji-color-accent-contrast`、`--iquji-color-action-contrast`），并确认两种模式下都满足 4.5:1 对比度。示例显式设置 `--iquji-color-accent-contrast: #ffffff`，因为 `#2f6feb` 在深色模式下需要白色文字才能保持可读。`--iquji-color-accent-strong` 决定强调文字（文字按钮、眉题）的颜色，如果希望文字强调色同步变化，请与 `--iquji-color-accent` 一起覆盖。内置测试只校验随包发布的数值。
- 间距、圆角和正文字号令牌会作用于消费它们的组件；间距令牌覆盖的是刻度，而不是所有历史字面量，因此修改间距后请检查紧凑控件是否仍然合适。
