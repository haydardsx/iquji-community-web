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

## State and layout decisions

| Role | Choice |
| --- | --- |
| Content | Use display for page introductions, title sizes for headings, body for reading and medium weight for labels. Keep captions for metadata. Put help and errors next to the field. Use start alignment and allow mixed scripts to wrap. |
| Density and shape | Start with 4, 8, 12, 16 and 24 for inline detail, icon gaps, controls, groups and sections. Use density-aware spacing in controls. Use control corners for inputs and buttons, panel corners for cards and overlay corners for dialogs and menus. |
| Interaction | Retain an indicator for a selected item after pointer release. Keep disabled semantics and a readable fill. A pending control reserves its original space. Use a visible error message linked to the field. |
| Overlays | Attach portals to their owning scope. Use popover, tooltip, modal and toast layers. Restore focus when closing a keyboard interaction. Give every icon action an accessible name and keep decorative icons out of the accessibility tree. |
| Workbench | Preserve drafts and selection when resizing or changing styles. Offer keyboard resizing and a visible alternative to dragging or context menus. Keep editing shortcuts local to the active editor or terminal. |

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

## 状态与布局决策

| 用途 | 采用方式 |
| --- | --- |
| 阅读 | 展示字用于页首，标题按章节分级，正文承担阅读，中等字重标识标签，说明字用于元数据。帮助和错误紧邻字段。内容按行首对齐，允许中英文混排换行。 |
| 密度与形状 | 行内细节、图文间隔、控件、组内留白和分区依次从 4、8、12、16、24 起选。控件间距跟随密度。输入框和按钮用控件圆角，卡片用面板圆角，弹窗和菜单用浮层圆角。 |
| 状态 | 指针松开后选中项保留标记。禁用保留语义及可辨认的底色。加载保留原占位。错误文字可见并与对应字段关联。 |
| 浮层 | 浮层挂到所属作用域。分别使用弹出层、提示、模态框和通知层级。键盘关闭后恢复焦点。图标操作提供可访问名称，装饰图标从辅助技术树中隐藏。 |
| 工作台 | 调整尺寸或切换风格时保留草稿与选择。分栏提供键盘调节，拖放与右键菜单提供可见替代入口。编辑器和终端只在激活时处理自己的快捷键。 |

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
