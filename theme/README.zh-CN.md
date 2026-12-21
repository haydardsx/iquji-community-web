# @iquji-community/web-theme

[English](README.md)

提供设计令牌和 React 主题上下文。16 种风格可分别搭配浅色、深色或跟随系统。

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-theme
```

```tsx
import "@iquji-community/web-theme/tokens.css";
import { IqujiThemeProvider } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Theme({ children }: { children: ReactNode }) {
  return (
    <IqujiThemeProvider defaultMode="system" preset="iquji" presetStorageKey="ui.preset">
      {children}
    </IqujiThemeProvider>
  );
}
```

## 令牌

样式表、JSON、动效和终端默认值均从 `theme/src/tokens.ts` 和 `theme/src/presets.ts` 生成。维护者修改后，在主题包目录运行 `bun run generate`。应用在其他样式表前引入 `@iquji-community/web-theme/tokens.css`，需要读取令牌值的工具可使用 `@iquji-community/web-theme/tokens.json`。TypeScript 项目可从 `@iquji-community/web-theme/tokens` 导入 `IQUJI_TOKENS` 和类型 `IqujiTokenName`。

| 分组 | 代表令牌 |
| --- | --- |
| 表面 | `--iquji-color-canvas`、`--iquji-color-surface`、`--iquji-color-surface-raised`、`--iquji-color-surface-muted`、`--iquji-color-surface-hover`、`--iquji-color-overlay`，以及 `--iquji-appearance-surface-*` 语义别名 |
| 文字与边框 | `--iquji-color-text`、`--iquji-color-muted`、`--iquji-color-subtle`、`--iquji-color-inverse-text`、`--iquji-color-border`、`--iquji-color-border-strong`、`--iquji-color-control-border`、`--iquji-color-control-hover-border`、`--iquji-color-control-focus-border`、`--iquji-control-focus-shadow` |
| 强调与操作 | `--iquji-color-accent`、`--iquji-color-accent-strong`、`--iquji-color-accent-contrast`、`--iquji-color-accent-soft`、`--iquji-color-action-primary`、`--iquji-color-action-primary-hover`、`--iquji-color-action-danger`、`--iquji-color-action-danger-hover`、`--iquji-color-action-contrast` |
| 状态与禁用 | `--iquji-color-neutral-{fill,text}`、`--iquji-color-{info,positive,warning,critical}-{fill,text,border}`、`--iquji-color-disabled-{fill,text}` |
| 选区、高亮与终端 | `--iquji-color-selection`、`--iquji-color-highlight-{yellow,green,blue,purple,pink}`、`--iquji-color-terminal-{bg,text,border,cursor,selection}` |
| 字体排印 | `--iquji-font-sans`、`--iquji-font-heading`、`--iquji-font-mono`、`--iquji-font-size-{micro,caption,body-sm,body-md,body-lg,title-sm,title-md,title-lg,display-sm..display-2xl}`、`--iquji-line-height-*`、`--iquji-font-weight-{regular,medium,semibold,bold}` |
| 间距与控件高度 | `--iquji-space-0-5` … `--iquji-space-16`（4px 基准，含 2px 半档）、`--iquji-density-space-*`、`--iquji-density-control-height*`、控件内边距、分组和区块间距、表格行高与导航行高 |
| 圆角 | `--iquji-radius-{xs,sm,md,lg,xl,2xl,pill,circle}`，以及角色别名 `--iquji-radius-control`（8px）、`--iquji-radius-panel`（12px）、`--iquji-radius-overlay`（16px） |
| 海拔与层级 | `--iquji-shadow-{surface,control,raised,overlay,modal,edge-start,edge-end}`、`--iquji-z-{content,sticky,shell,chrome,skip-link,window,popover,toast}`、`--iquji-blur-{sm,md,lg,xl}` |
| 动效与焦点 | `--iquji-motion-{control,overlay,route}`、`--iquji-ease-{standard,enter,exit}`、`--iquji-focus-ring` |

## 风格与明暗

`IQUJI_THEME_PRESETS` 列出全部风格标识，类型为 `IqujiThemePreset`。`parseIqujiThemePreset(value)` 校验外部输入，遇到未知标识返回 `undefined`。`IQUJI_TOKENS.presets[id]` 提供 `zh`、`en` 显示名与 `light`、`dark` 差异令牌。

| 选项 | 默认值 | 运行时切换 | 存储键 | 根元素属性 |
| --- | --- | --- | --- | --- |
| `preset` | `iquji` | `setPreset("linear")` | `presetStorageKey` | `data-preset` |
| `defaultMode` | `system` | `setMode("dark")` | `storageKey` | `data-theme` |
| `density` | `standard` | `setDensity("compact")` | `densityStorageKey` | `data-density` |

`useIqujiTheme()` 返回 `preset`、`mode`、`resolvedTheme`、`density`、`appearance` 及相应设置函数。`system` 监听系统偏好，`resolvedTheme` 和 `data-theme` 取值为 `light` 或 `dark`。存储键可选，分别命名后独立持久化。

纯 CSS 页面可直接在 `<html>` 设置这些属性。省略 `data-theme` 时按系统偏好切换明暗。减少动效时长为 `0.01ms`，玻璃风格支持减少透明度。

服务端渲染时，在 `head` 的样式表和应用脚本之前插入 `IqujiThemePrepaintScript`，或使用 `createIqujiThemePrepaintScript`。传入与主题上下文一致的初始选项和存储键，避免首帧切换。内容安全策略要求时传入 `nonce`。

## 局部主题

`IqujiThemeScope` 在局部容器设置风格、明暗模式、密度和外观。未指定 `preset` 时继承父级上下文的风格。它不会读写本地存储或修改文档根元素。每个容器都会重新计算令牌别名。使用跨容器弹层时，将容器的 React ref 传给 `@iquji-community/web-component` 的 `IqujiOverlayScopeProvider` 的 `container` 属性，让弹层继承同一组变量。

```tsx
import { IqujiThemeScope } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return (
    <IqujiThemeScope preset="linear" defaultMode="dark" density="compact" className="brand-scope">
      {children}
    </IqujiThemeScope>
  );
}
```

## 密度

在 `IqujiThemeProvider` 上设置 `density="compact"`、`"standard"` 或 `"spacious"`，或在 `<html>` 上设置相应的 `data-density`，会一次性切换空间刻度、控件内边距、控件高度、表格行高和导航行高。标准模式使用 44px 控件与 44px 表格和导航行高。紧凑模式使用 36px，宽松模式使用 52px。`setDensity()` 可在运行时切换，并可通过 `densityStorageKey` 记住选择。消费密度令牌的组件会同步更新。桌面工作台可针对内部区域继续覆盖个别尺寸。

## 可选外观扩展

16 种风格均随基础包提供。需要独立的平面或磨砂扩展时，安装 `@iquji-community/web-theme-appearance`，并在应用样式入口中组合导入。基础主题仍可单独使用。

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
