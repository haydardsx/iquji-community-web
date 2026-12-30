# Changelog

## 1.2.0

- Keep all ten packages together. Type sizes follow the root font. Small and medium icon sizes and the tooltip layer now use theme tokens.
- Keep pending labels in the layout, distinguish selection from press, and prevent nested controls from activating their parent row. Use Escape to dismiss tooltips. A drawer without a visible title accepts an optional `aria-label`.
- Improve glass contrast and fall back to opaque surfaces with forced colors, reduced transparency or missing blur support. Keep the same 16 preset IDs.
- Switch light and dark modes directly or choose the system setting from the arrow. Override material, density, radius, shadow and accent across examples. Copy the resulting CSS from Appearance.

### 简体中文

- 十个包统一升级。字号跟随根字体，常用图标尺寸和提示层级从主题读取。
- 加载时保留标签占位，选中与按压分开表达。行内控件不再误触发行操作，提示可用 Escape 关闭。无可见标题的抽屉可传入可选的 `aria-label`。
- 提升玻璃表面的对比度。在强制色、减少透明度或无法模糊时回落实色，保留 16 个风格 ID。
- 点日月图标切换明暗，展开箭头可跟随系统。外观面板支持单独调整材质、密度、圆角、阴影和主色，可复制 CSS。

## 1.1.1

- Choose from 16 presets in `@iquji-community/web-theme`. Import `tokens.css`, set `preset` on `IqujiThemeProvider` or `IqujiThemeScope`, and switch with `useIqujiTheme().setPreset`. Existing themes default to `iquji`.
- Keep the selected style across reloads by giving the provider and prepaint script the same `presetStorageKey`. Light or dark mode, density and surface appearance stay independent.
- Try each preset in the bilingual examples. Adjust the primary color, corner radius, density and shadows in the Appearance panel and copy CSS overrides.
- Upgrade all ten packages together. The bundled `design.json` links to the matching component guidelines. For TypeScript fixtures that construct `IqujiThemeContextValue`, add `preset` and `setPreset`.

### 简体中文

- `@iquji-community/web-theme` 内置 16 种风格。加载 `tokens.css` 后，在 `IqujiThemeProvider` 或 `IqujiThemeScope` 设置 `preset`，运行时用 `useIqujiTheme().setPreset` 切换。默认风格为 `iquji`。
- 为 Provider 和首帧脚本设置相同的 `presetStorageKey`，刷新后恢复所选风格。明暗模式、密度和表面样式分别控制。
- 在双语示例的外观面板预览风格，调整主色、圆角、密度和投影，复制自定义 CSS。
- 十个包统一升级。可从安装包的 `design.json` 读取同版本组件规范。手动构造 `IqujiThemeContextValue` 的测试数据须补充 `preset` 和 `setPreset`。

## 1.0.0

Community Web V2 upgrades all ten packages together. Read the [migration guide](https://github.com/haydardsx/iquji-community-web/blob/v1.0.0/docs/migration.md) or [中文迁移指南](https://github.com/haydardsx/iquji-community-web/blob/v1.0.0/docs/migration.zh-CN.md) before upgrading from 0.4.2.

### Breaking changes

- Import common controls from `@iquji-community/web-component` and use `/patterns`, `/layouts`, `/workbench`, `/window`, `/data-table` or `/log-viewer` for the corresponding features. Install the optional peer `@tanstack/react-table@8.21.3` for tables.
- Use `Iquji` for components and types and `useIquji` for hooks. Replace `StatusBadge` with `IqujiBadge` and `IqujiPageHeading` with `IqujiPageHeader`. Map the former positive and critical tones to success and danger.
- Replace desktop shell and layout imports with `IqujiWorkbenchShell`, `IqujiWorkbench` and `IqujiSplitView`. Migrate fullscreen flags to a single view state and choose content or documents for the secondary pane. Window actions belong to the host.
- Import text editing and Markdown from `web-editor/text` and rich editing from `web-editor/rich-text`. The root provides shared layout and viewport APIs.
- Move terminal transport from the network package to `web-terminal/transport` and supply initialization and resize frames through the adapter options. Locale providers derive supported languages from catalogs and require explicit opt-in to update the document language.

### Design and behavior

- The default brand is `#8c1c21`. Load theme tokens before component styles. Use scoped themes, density and appearance to customize independent regions. Every package includes a versioned `design.json` and local guides.
- Browse folders with `IqujiTree`, show richer entries with `IqujiTreeList`, or compare columns with `IqujiTreeTable` from `/data-table`. Search preserves parent paths and clearing it restores the previous expansion state.
- Try six styles in the documentation site's Appearance panel. Adjust color, corners, shadows and density, then copy the public CSS variables into your app. The presets stay in Preview.
- Preserve workbench preferences as containers shrink, skip disabled tabs and restore focus after pane changes. Improve date selection, multi-select keyboard interactions, filtered tables and empty settings navigation.
- Render escaped Markdown during SSR, respect custom editor colors, update terminal measurements after visibility changes and switch query clients when the supplied client changes.
- Explore eleven bilingual page patterns and a document review workbench. Terminal examples use in-memory data. External contributors can open pull requests from forks to `main` with read-only checks.

## 0.4.2

- 组件、编辑器、终端和预览站统一使用可覆盖的颜色、排印、间距、圆角和动效令牌。
- 新增宽松密度，支持运行时切换、独立保存密度偏好和首帧恢复。
- 新增可选的 `@iquji-community/web-theme-appearance`，提供平面与磨砂样式及中英文交互示例。

## 0.4.1

- 修复禁用输入框、下拉框和日期控件在深色及跟随系统主题下的背景，保留按钮的浅灰禁用语义与正式禁用状态。

## Unreleased

- Check contribution and release pull requests in this repository.

## [0.4.0]

- Add desktop workbench panels and tabs with bilingual examples.

## [0.3.0]

- Publish terminal components as a separate package.

## [0.2.2]

- Restore the component catalog and display source code with examples.

## [0.2.1]

- Publish bilingual component guides with interactive previews.
