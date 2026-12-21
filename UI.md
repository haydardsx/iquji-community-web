# Component guidelines

Use the installed package’s `design.json` to find its version, entry points, component signatures and examples. Keep the packages on one version. Import public exports only. The application owns navigation, permissions, content, drafts and host window operations.

## Pick a component

| Task | Public component | Required behavior |
| --- | --- | --- |
| Act or navigate | `IqujiButton`, `IqujiIconButton`, `IqujiButtonLink` | Use native button or link semantics. Give icons a name. Forward events and ref to one interactive element. |
| Edit | `IqujiField`, `IqujiInput`, `IqujiSelect` | Associate visible labels, help and errors. Pair a controlled value with its callback. Keep drafts on failure. |
| Choose a mode or page | `IqujiSegmentedControl`, `IqujiTabs` | Use a selector for a value and tabs for panels. Keep keyboard focus visible. |
| Compare or browse | `IqujiDataTable`, `IqujiTree`, `IqujiTreeTable` | Keep filters next to results and selection stable during refresh. Use the table entry point for data tables. |
| Show progress or results | `IqujiLoadingState`, `IqujiEmptyState`, `IqujiAlert` | Distinguish loading, no matches and failure. Show one message with a real recovery action. |
| Interrupt or confirm | `IqujiDialog`, `IqujiConfirmDialog`, `IqujiDrawer` | Name the action and consequence, focus a safe choice, trap focus and restore it on close. |
| Organize a page | `IqujiPageHeader`, `IqujiAppShell`, `IqujiWorkbench` | Order scope, object, state and action. Keep one primary action. Use a narrow drawer when panes cannot fit. |

## Theme contract

Load tokens before component styles. Use `IqujiThemeProvider` at the root. To isolate a region use `IqujiThemeScope` and attach overlays to its host with `IqujiOverlayScopeProvider`.

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiThemeScope } from "@iquji-community/web-theme";
import { IqujiButton } from "@iquji-community/web-component";

export function Save({ onSave }: { onSave: () => void }) {
  return <IqujiThemeScope preset="iquji" defaultMode="system" density="standard">
    <IqujiButton onClick={onSave}>Save</IqujiButton>
  </IqujiThemeScope>;
}
```

- Use `IQUJI_THEME_PRESETS` for the catalog and `useIqujiTheme().setPreset` for changes. Match storage keys between provider and prepaint script. Keep color mode, density and preset independent.
- Use semantic tokens for surface, text, action, focus, shape, spacing and motion. Scope overrides. Do not restyle component internals. The appearance panel exports CSS for custom values.
- The default uses precise grouping, quiet surfaces and fine overlay shadows. Reserve brand red `#8C1C21` for emphasis. Use white text or icons on enabled red buttons and a muted gray surface with gray content and native disabled semantics for disabled buttons. Mark destructive actions explicitly.
- Check each preset in light and dark mode. Test narrow windows, long translations, keyboard access, reduced motion, reduced transparency and forced colors. Verify normal, hover, focus, pressed, selected, disabled, pending, error and empty states. Preserve state when switching styles.
- Measure contrast on the rendered background. Require 4.5∶1 for body text and 3∶1 for essential outlines and focus indicators. Provide touch targets of at least 40px or equivalent hit areas with 8px separation.

## Presets

- iquji `iquji`
- Linear `linear`
- Glassmorphism `glassmorphism`
- Liquid glass `liquid-glass`
- Aurora `aurora`
- Claymorphism `claymorphism`
- Neumorphism `neumorphism`
- Cyberpunk `cyberpunk`
- Pixel `pixel`
- Y2K `y2k`
- Hand-drawn `hand-drawn`
- Dark luxury `dark-luxury`
- Bento grid `bento`
- Neo-brutalism `neo-brutalism`
- Swiss `swiss`
- Editorial `editorial`

<!-- zh-CN -->

# 组件使用规范

先读已安装包的 `design.json`，核对版本、出口、组件签名和示例。各包统一版本，只从公开入口导入。应用负责路由、权限、内容、草稿和宿主窗口操作。

## 组件选择

| 任务 | 公开组件 | 必须满足 |
| --- | --- | --- |
| 执行动作、跳转 | `IqujiButton`、`IqujiIconButton`、`IqujiButtonLink` | 保留原生按钮或链接语义。图标须有名称。事件和 ref 传给同一个交互元素，禁止嵌套按钮。 |
| 编辑 | `IqujiField`、`IqujiInput`、`IqujiSelect` | 关联可见标签、说明与错误。受控值和回调成对提供，失败保留草稿。 |
| 切换选项或页面 | `IqujiSegmentedControl`、`IqujiTabs` | 选值用分段控件，切换内容用标签页。保持键盘焦点可见。 |
| 比较与浏览 | `IqujiDataTable`、`IqujiTree`、`IqujiTreeTable` | 筛选靠近结果，刷新保持选择和已有数据。数据表从专用入口导入。 |
| 进度和结果 | `IqujiLoadingState`、`IqujiEmptyState`、`IqujiAlert` | 区分加载、无匹配与失败。同一问题只反馈一次，提供可执行的恢复动作。 |
| 确认与编辑 | `IqujiDialog`、`IqujiConfirmDialog`、`IqujiDrawer` | 说明动作和后果，默认聚焦安全选项。焦点留在弹窗内，关闭后返回触发控件。 |
| 组织页面 | `IqujiPageHeader`、`IqujiAppShell`、`IqujiWorkbench` | 依次呈现范围、对象、状态和操作。每组决策一个主操作。窄屏分栏放不下时改用抽屉。 |

## 主题与令牌

先加载令牌，再加载组件样式。全局使用 `IqujiThemeProvider`。局部用 `IqujiThemeScope`，配合 `IqujiOverlayScopeProvider` 将浮层挂载到同一宿主。

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiThemeScope } from "@iquji-community/web-theme";
import { IqujiButton } from "@iquji-community/web-component";

export function Save({ onSave }: { onSave: () => void }) {
  return <IqujiThemeScope preset="iquji" defaultMode="system" density="standard">
    <IqujiButton onClick={onSave}>保存</IqujiButton>
  </IqujiThemeScope>;
}
```

- 用 `IQUJI_THEME_PRESETS` 读取目录，用 `useIqujiTheme().setPreset` 切换风格。首帧脚本和 Provider 的存储键保持一致。风格、明暗、密度独立控制。
- 表面、文本、操作、焦点、形状、间距与动效使用语义令牌。自定义值限制在作用域内，禁止覆盖组件内部样式。右上角外观面板可复制 CSS。
- 默认风格采用紧凑分组、克制的表面与精细的浮层投影。品牌红 `#8C1C21` 用于强调。可用的红底按钮使用白字或白色图标，禁用时用灰底灰色内容并保留原生禁用语义。危险操作须明确写出后果。
- 逐风格检查明暗模式、窄窗口、长译文、键盘、减少动效、降低透明度与强制颜色。覆盖默认、悬停、聚焦、按下、选中、禁用、加载、错误与空态，切换风格保留当前操作。
- 按实际背景测量对比度。正文至少 4.5∶1，必要边界和焦点至少 3∶1。触控目标至少 40px，或提供等效命中区并保持 8px 间隔。

## 风格目录

- iquji `iquji`
- 线性风格 `linear`
- 玻璃拟态 `glassmorphism`
- 液态玻璃 `liquid-glass`
- 极光风 `aurora`
- 黏土拟态 `claymorphism`
- 新拟态 `neumorphism`
- 赛博朋克 `cyberpunk`
- 像素风 `pixel`
- Y2K `y2k`
- 手绘风 `hand-drawn`
- 暗色奢华 `dark-luxury`
- Bento 网格 `bento`
- 新粗野主义 `neo-brutalism`
- 瑞士风格 `swiss`
- 杂志风 `editorial`
