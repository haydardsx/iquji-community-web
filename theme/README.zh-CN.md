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

样式表、JSON、动效和终端默认值均从 `theme/src/tokens.ts` 生成。维护者修改该文件后，在主题包目录运行 `bun run generate`。应用在其他样式表前引入 `@iquji-community/web-theme/tokens.css`，需要读取令牌值的工具可使用 `@iquji-community/web-theme/tokens.json`。TypeScript 项目可从 `@iquji-community/web-theme/tokens` 导入 `IQUJI_TOKENS` 和类型 `IqujiTokenName`。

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

`IqujiThemeProvider` 接受 `defaultMode`（`"light"`、`"dark"` 或 `"system"`，默认 `"system"`）、`density`（`"compact"`、`"standard"` 或 `"spacious"`，默认 `"standard"`）、可选的 `storageKey` 和可选的 `densityStorageKey`。两个存储键由应用自行命名并分别持久化主题模式和密度。它会把解析后的主题写入 `data-theme`、把密度写入 `data-density`，并设置 `<html>` 的 `colorScheme`。`useIqujiTheme()` 返回 `{ mode, resolvedTheme, density, appearance, setMode, setDensity, setAppearance }`。

为避免服务端渲染或代码分割应用在首帧闪烁，请在文档 `head` 中、样式表和应用脚本之前渲染 `IqujiThemePrepaintScript`（或使用 `createIqujiThemePrepaintScript`），并传入与主题上下文相同的 `defaultMode`、`density`、`storageKey` 和 `densityStorageKey`。如果内容安全策略要求，请传入 `nonce`。

## 局部主题

`IqujiThemeScope` 在局部容器上独立设置明暗模式、密度和外观。它不会读写本地存储或修改文档根元素。每个容器都会重新计算令牌别名。使用跨容器弹层时，将容器的 React ref 传给 `@iquji-community/web-component` 的 `IqujiOverlayScopeProvider` 的 `container` 属性，让弹层继承同一组变量。

```tsx
import { IqujiThemeScope } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return (
    <IqujiThemeScope defaultMode="dark" density="compact" className="brand-scope">
      {children}
    </IqujiThemeScope>
  );
}
```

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

默认主操作色为 `#8c1c21`。在引入主题样式表后，用下方选择器调整局部品牌。全局定制可将 `.brand-scope` 改为 `:root`。同时检查强调色、操作色和文字对比度，所有正文配色需达到 4.5:1。

```css
.brand-scope {
  --iquji-color-accent: #166353;
  --iquji-color-accent-strong: #104d40;
  --iquji-color-accent-contrast: #ffffff;
  --iquji-color-accent-soft: #e4f5ef;
  --iquji-color-action-primary: #166353;
  --iquji-color-action-primary-hover: #104d40;
  --iquji-color-action-contrast: #ffffff;
  --iquji-radius-control: 6px;
}

.brand-scope[data-theme="dark"] {
  --iquji-color-accent: #78d4b8;
  --iquji-color-accent-strong: #a2edd5;
  --iquji-color-accent-contrast: #17181c;
  --iquji-color-accent-soft: #1c3932;
}
```
