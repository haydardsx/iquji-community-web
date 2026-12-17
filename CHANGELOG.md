# Changelog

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
