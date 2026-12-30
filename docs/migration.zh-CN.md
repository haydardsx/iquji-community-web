# 升级到 1.2.0

## 从 1.1.1 升级

十个包一起升级。现有导入、受控值、回调和风格 ID 保持有效。无可见标题的 `IqujiDrawer` 可以补充 `aria-label`，并通过 `closeLabel` 提供可识别的关闭入口。带可见标题时沿用标题。

字号令牌从 px 改为 rem。默认根字号 16px 下尺寸不变。设置了自定义根字号的页面要检查导航、表单和大字号换行。读取像素尺寸时用元素的计算样式。重新生成曾复制的外观 CSS，保留强制色与减少透明度的降级规则。单独使用磨砂包时也要更新主题包。

## 从 1.0.0 升级

所有 Community Web 包统一升级，已有导入方式保持有效。16 种风格随 `@iquji-community/web-theme` 提供。继续加载 `tokens.css`，在 `IqujiThemeProvider` 或 `IqujiThemeScope` 设置 `preset="linear"` 即可从默认的 `iquji` 切换为线性风格。用 `IQUJI_THEME_PRESETS` 枚举风格，用 `parseIqujiThemePreset` 校验已保存的值。Provider 和首帧脚本的 `presetStorageKey` 须一致。

手动构造 `IqujiThemeContextValue` 的测试数据须补充 `preset` 和 `setPreset`。调用 `useIqujiTheme()` 时自动获得这两个字段。

## 从 0.4.2 升级到 1.0.0

统一升级所有包。先引入主题的 tokens.css，再引入组件的 styles.css，或使用 core.css 配合领域样式。使用数据表格时安装 @tanstack/react-table 8.21.3。下方表格省略包名前缀 @iquji-community/web-，井号后是导出名称。

## 控件与样式

以 IqujiBadge 的 success、danger 替代 positive、critical。页面标题统一使用 IqujiPageHeader，原 kicker、summary、aside 对应 eyebrow、description、actions。保留 title 和 titleId。应用外壳的 navigation 和 navigationGroups 二选一。用 IqujiTone 表示进度和时间线状态。操作填充、强调文字和键盘边界分别使用 action-primary、accent、focus 语义色。局部浮层挂载到主题宿主，更新自定义的工作台、页签与窗口类名。

## 工作台

主区域与导航改为 primary 和 navigation。历史按钮放入 toolbar，窗口装饰放入 titleBar，底部状态放入 statusBar。多个全屏参数统一为 view。只保存通过校验的偏好宽度。辅助区域只选 content 或 documents，由应用管理文档关闭及新增。页签的 activeTabId、onActiveTabChange 和 onTabClose 改为 activeId、onActiveChange 和 onClose。
```tsx
import { IqujiWorkbench, type IqujiWorkbenchState } from "@iquji-community/web-component/workbench";
import { useState } from "react";

export function Review() {
  const [layout, setLayout] = useState<IqujiWorkbenchState>({
    view: "split", navigationCollapsed: false, navigationWidth: 240, secondaryWidth: 420,
  });
  return <div style={{height: 360}}>
    <IqujiWorkbench value={layout} onChange={setLayout}
      labels={{navigation:"Documents",primary:"Reader",secondary:"Notes"}}
      navigation="Index" primary="Draft"
      secondary={{kind:"documents", tabs:[{id:"notes",label:"Notes",content:"Review"}]}}/>
  </div>;
}
```

## 编辑器、终端与基础设施

编辑布局和视口从根入口导入。文本、预设、Markdown 和诊断使用 text，富文本、扩展和工具栏使用 rich-text。服务端先显示转义文本。使用 web-terminal/transport 的 createIqujiTerminalConnection，通过 initialize 和 resize 传入应用帧。终端示例只使用内存连接。语言首帧使用 initialLocale 并显式指定回退语言，文档语言同步只在根层开启。查询客户端按请求隔离。

## 导出变更清单

| 0.4.2 | 1.0.0 | 处理 |
| --- | --- | --- |
| `theme#Density` | `theme#IqujiDensity` | Rename |
| `theme#ResolvedTheme` | `theme#IqujiResolvedTheme` | Rename |
| `theme#ThemeMode` | `theme#IqujiThemeMode` | Rename |
| `theme#ThemePrepaintOptions` | `theme#IqujiThemePrepaintOptions` | Rename |
| `theme#createThemePrepaintScript` | `theme#createIqujiThemePrepaintScript` | Rename |
| `theme#parseDensity` | `theme#parseIqujiDensity` | Rename |
| `theme#parseThemeMode` | `theme#parseIqujiThemeMode` | Rename |
| `theme#resolveThemeMode` | `theme#resolveIqujiThemeMode` | Rename |
| `motion#iqujiMotionDuration` | `motion#IQUJI_MOTION_DURATION` | Rename |
| `motion#iqujiMotionEasing` | `motion#IQUJI_MOTION_EASING` | Rename |
| `motion#iqujiMotionPresets` | `motion#IQUJI_MOTION_PRESETS` | Rename |
| `motion#iqujiMotionVariants` | `motion#IQUJI_MOTION_VARIANTS` | Rename |
| `i18n#Locale` | `i18n#IqujiLocale` | Rename |
| `i18n#MessageCatalog` | `i18n#IqujiMessageCatalog` | Rename |
| `i18n#MessageValues` | `i18n#IqujiMessageValues` | Rename |
| `i18n#createTranslator` | `i18n#createIqujiTranslator` | Rename |
| `i18n#parseLocale` | `i18n#parseIqujiLocale` | Rename |
| `query#iqujiQueryClientDefaults` | `query#IQUJI_QUERY_CLIENT_DEFAULTS` | Rename |
| `query#isAuthorizationQueryError` | `query#isIqujiAuthorizationQueryError` | Rename |
| `network#FetchImplementation` | `network#IqujiFetchImplementation` | Rename |
| `network#HttpRequestOptions` | `network#IqujiHttpRequestOptions` | Rename |
| `network#HttpTimeoutError` | `network#IqujiHttpTimeoutError` | Rename |
| `network#HttpTransportOptions` | `network#IqujiHttpTransportOptions` | Rename |
| `network#JsonRequest` | `network#IqujiJsonRequest` | Rename |
| `network#JsonTransportError` | `network#IqujiJsonTransportError` | Rename |
| `network#JsonTransportOptions` | `network#IqujiJsonTransportOptions` | Rename |
| `network#TerminalConnection` | `terminal#IqujiTerminalConnection` | Redesign |
| `network#TerminalConnectionSurface` | `terminal#IqujiTerminalSurface` | Redesign |
| `network#TerminalSize` | `terminal#IqujiTerminalSize` | Rename |
| `network#createHttpTransport` | `network#createIqujiHttpTransport` | Rename |
| `network#createJsonTransport` | `network#createIqujiJsonTransport` | Rename |
| `network#createTerminalConnection` | `terminal/transport#createIqujiTerminalConnection` | Redesign |
| `network/test-support#FetchRecord` | `network/test-support#IqujiFetchRecord` | Rename |
| `network/test-support#createFetchRecorder` | `network/test-support#createIqujiFetchRecorder` | Rename |
| `component#AppNavigationItem` | `component/layouts#IqujiAppNavigationItem` | Rename |
| `component#AppShell` | `component/layouts#IqujiAppShell` | Rename |
| `component#AppShellProps` | `component/layouts#IqujiAppShellProps` | Rename |
| `component#CalendarDay` | `component#IqujiCalendarDay` | Rename |
| `component#ColumnDef` | `component/data-table#IqujiDataTableColumn` | Rename |
| `component#IconButton` | `component#IqujiIconButton` | Rename |
| `component#IconButtonProps` | `component#IqujiIconButtonProps` | Rename |
| `component#IqujiCalendarProps` | `component#IqujiCalendarProps` | Redesign |
| `component#IqujiConfirmDialog` | `component/patterns#IqujiConfirmDialog` | Move |
| `component#IqujiConfirmDialogProps` | `component/patterns#IqujiConfirmDialogProps` | Move |
| `component#IqujiDataTable` | `component/data-table#IqujiDataTable` | Move |
| `component#IqujiDataTableProps` | `component/data-table#IqujiDataTableProps` | Move |
| `component#IqujiDatePickerProps` | `component#IqujiDatePickerProps` | Redesign |
| `component#IqujiDesktopAccount` | `component/patterns#IqujiAccountPopover` | Rename |
| `component#IqujiDesktopAccountCard` | `component/patterns#IqujiAccountCard` | Rename |
| `component#IqujiDesktopAccountCardProps` | `component/patterns#IqujiAccountCardProps` | Rename |
| `component#IqujiDesktopAccountItem` | `component/patterns#IqujiAccountItem` | Rename |
| `component#IqujiDesktopAccountProps` | `component/patterns#IqujiAccountPopoverProps` | Rename |
| `component#IqujiDesktopAccountSection` | `component/patterns#IqujiAccountSection` | Rename |
| `component#IqujiDesktopAccountUsage` | `component/patterns#IqujiAccountUsage` | Rename |
| `component#IqujiDesktopLeadingTab` | `component/workbench#IqujiDocumentTab` | Redesign |
| `component#IqujiDesktopNewTabPage` | `component/patterns#IqujiNewTabPage` | Rename |
| `component#IqujiDesktopNewTabPageProps` | `component/patterns#IqujiNewTabPageProps` | Rename |
| `component#IqujiDesktopRail` | `component#IqujiNavigationRail` | Rename |
| `component#IqujiDesktopRailItem` | `component#IqujiNavigationRailItem` | Rename |
| `component#IqujiDesktopRailProps` | `component#IqujiNavigationRailProps` | Rename |
| `component#IqujiDesktopShell` | `component/workbench#IqujiWorkbenchShell` | Rename |
| `component#IqujiDesktopShellProps` | `component/workbench#IqujiWorkbenchShellProps` | Rename |
| `component#IqujiDesktopTab` | `component/workbench#IqujiDocumentTab` | Rename |
| `component#IqujiDesktopTabStrip` | `component/workbench#IqujiDocumentTabs` | Rename |
| `component#IqujiDesktopTabStripProps` | `component/workbench#IqujiDocumentTabsProps` | Rename |
| `component#IqujiDesktopTitleBar` | `component/window#IqujiWindowTitleBar` | Rename |
| `component#IqujiDesktopTitleBarProps` | `component/window#IqujiWindowTitleBarProps` | Rename |
| `component#IqujiDesktopWorkbench` | `component/workbench#IqujiWorkbench` | Redesign |
| `component#IqujiDesktopWorkbenchFullscreenTarget` | `component/workbench#IqujiWorkbenchView` | Redesign |
| `component#IqujiDesktopWorkbenchHistoryNavigation` | `component/workbench#IqujiWorkbenchProps` | Redesign |
| `component#IqujiDesktopWorkbenchProps` | `component/workbench#IqujiWorkbenchProps` | Redesign |
| `component#IqujiDesktopWorkbenchTab` | `component/workbench#IqujiWorkbenchDocument` | Redesign |
| `component#IqujiFormDialog` | `component/patterns#IqujiFormDialog` | Move |
| `component#IqujiFormDialogProps` | `component/patterns#IqujiFormDialogProps` | Move |
| `component#IqujiFormStep` | `component/patterns#IqujiFormStep` | Move |
| `component#IqujiFormSteps` | `component/patterns#IqujiFormSteps` | Move |
| `component#IqujiFormStepsProps` | `component/patterns#IqujiFormStepsProps` | Move |
| `component#IqujiLogEntry` | `component/log-viewer#IqujiLogEntry` | Move |
| `component#IqujiLogErrorInfo` | `component/log-viewer#IqujiLogErrorInfo` | Move |
| `component#IqujiLogLevel` | `component/log-viewer#IqujiLogLevel` | Move |
| `component#IqujiLogViewer` | `component/log-viewer#IqujiLogViewer` | Move |
| `component#IqujiLogViewerProps` | `component/log-viewer#IqujiLogViewerProps` | Move |
| `component#IqujiMultiSelect` | `component#IqujiMultiSelect` | Redesign |
| `component#IqujiMultiSelectOption` | `component#IqujiMultiSelectOption` | Redesign |
| `component#IqujiMultiSelectProps` | `component#IqujiMultiSelectProps` | Redesign |
| `component#IqujiPageHeader` | `component/patterns#IqujiPageHeader` | Move |
| `component#IqujiPageHeaderProps` | `component/patterns#IqujiPageHeaderProps` | Move |
| `component#IqujiPageHeading` | `component/patterns#IqujiPageHeader` | Merge |
| `component#IqujiPageHeadingProps` | `component/patterns#IqujiPageHeaderProps` | Merge |
| `component#IqujiProgressTone` | `component#IqujiTone` | Merge |
| `component#IqujiSearchDialog` | `component/patterns#IqujiSearchDialog` | Move |
| `component#IqujiSearchDialogGroup` | `component/patterns#IqujiSearchDialogGroup` | Move |
| `component#IqujiSearchDialogItem` | `component/patterns#IqujiSearchDialogItem` | Move |
| `component#IqujiSearchDialogProps` | `component/patterns#IqujiSearchDialogProps` | Move |
| `component#IqujiSettingsActionRow` | `component/patterns#IqujiSettingsActionRow` | Move |
| `component#IqujiSettingsActionRowProps` | `component/patterns#IqujiSettingsActionRowProps` | Move |
| `component#IqujiSettingsContent` | `component/patterns#IqujiSettingsContent` | Move |
| `component#IqujiSettingsContentProps` | `component/patterns#IqujiSettingsContentProps` | Move |
| `component#IqujiSettingsLayout` | `component/layouts#IqujiSettingsLayout` | Move |
| `component#IqujiSettingsLayoutProps` | `component/layouts#IqujiSettingsLayoutProps` | Move |
| `component#IqujiSettingsNav` | `component/patterns#IqujiSettingsNav` | Move |
| `component#IqujiSettingsNavGroup` | `component/patterns#IqujiSettingsNavGroup` | Move |
| `component#IqujiSettingsNavItem` | `component/patterns#IqujiSettingsNavItem` | Move |
| `component#IqujiSettingsNavProps` | `component/patterns#IqujiSettingsNavProps` | Move |
| `component#IqujiSettingsNavSearch` | `component/patterns#IqujiSettingsNavSearch` | Move |
| `component#IqujiSettingsRow` | `component/patterns#IqujiSettingsRow` | Move |
| `component#IqujiSettingsRowProps` | `component/patterns#IqujiSettingsRowProps` | Move |
| `component#IqujiSettingsSection` | `component/patterns#IqujiSettingsSection` | Move |
| `component#IqujiSettingsSectionProps` | `component/patterns#IqujiSettingsSectionProps` | Move |
| `component#IqujiSettingsSelectRow` | `component/patterns#IqujiSettingsSelectRow` | Move |
| `component#IqujiSettingsSelectRowProps` | `component/patterns#IqujiSettingsSelectRowProps` | Move |
| `component#IqujiSettingsSwitchRow` | `component/patterns#IqujiSettingsSwitchRow` | Move |
| `component#IqujiSettingsSwitchRowProps` | `component/patterns#IqujiSettingsSwitchRowProps` | Move |
| `component#IqujiTimelineTone` | `component#IqujiTone` | Merge |
| `component#IqujiTitleBarActions` | `component#IqujiActionTooltipProvider` | Rename |
| `component#IqujiTour` | `component/patterns#IqujiTour` | Move |
| `component#IqujiTourProps` | `component/patterns#IqujiTourProps` | Move |
| `component#IqujiTourStep` | `component/patterns#IqujiTourStep` | Move |
| `component#IqujiWorkbenchDisplayMode` | `component/workbench#IqujiWorkbenchView` | Merge |
| `component#IqujiWorkbenchGeometry` | `component/workbench#IqujiSplitViewGeometry` | Rename |
| `component#IqujiWorkbenchLayout` | `component/workbench#IqujiSplitView` | Redesign |
| `component#IqujiWorkbenchLayoutProps` | `component/workbench#IqujiSplitViewProps` | Redesign |
| `component#IqujiWorkbenchSurfaceMode` | `component/workbench#IqujiWorkbenchView` | Merge |
| `component#StatusBadge` | `component#IqujiBadge` | Merge |
| `component#StatusBadgeProps` | `component#IqujiBadgeProps` | Merge |
| `component#formatCalendarDate` | `component#formatIqujiCalendarDate` | Rename |
| `component#parseCalendarDate` | `component#parseIqujiCalendarDate` | Rename |
| `component#parseLogLine` | `component/log-viewer#parseIqujiLogLine` | Rename |
| `editor#EDITOR_ALIGNMENT_TOOLS` | `editor/rich-text#IQUJI_EDITOR_ALIGNMENT_TOOLS` | Rename |
| `editor#EDITOR_HIGHLIGHT_COLORS` | `editor/rich-text#IQUJI_EDITOR_HIGHLIGHT_COLORS` | Rename |
| `editor#EDITOR_HIGHLIGHT_PALETTE` | `editor/rich-text#IQUJI_EDITOR_HIGHLIGHT_PALETTE` | Rename |
| `editor#EDITOR_TEXT_PALETTE` | `editor/rich-text#IQUJI_EDITOR_TEXT_PALETTE` | Rename |
| `editor#EditorColor` | `editor/rich-text#IqujiEditorColor` | Rename |
| `editor#EditorHighlight` | `editor/rich-text#IqujiEditorHighlight` | Rename |
| `editor#EditorHighlightColor` | `editor/rich-text#IqujiEditorHighlightColor` | Rename |
| `editor#EditorHighlightPreset` | `editor/rich-text#IqujiEditorHighlightPreset` | Rename |
| `editor#EditorTextColor` | `editor/rich-text#IqujiEditorTextColor` | Rename |
| `editor#EditorToolbarSlots` | `editor/rich-text#IqujiEditorToolbarSlots` | Rename |
| `editor#IQUJI_EDITOR_PRESETS` | `editor/text#IQUJI_EDITOR_PRESETS` | Move |
| `editor#IQUJI_FORMATTABLE_PRESETS` | `editor/text#IQUJI_FORMATTABLE_PRESETS` | Move |
| `editor#IqujiEditorColorControl` | `editor/rich-text#IqujiEditorColorControl` | Move |
| `editor#IqujiEditorColorControlProps` | `editor/rich-text#IqujiEditorColorControlProps` | Move |
| `editor#IqujiEditorPreset` | `editor/text#IqujiEditorPreset` | Move |
| `editor#IqujiRichTextAssembly` | `editor/rich-text#IqujiRichTextAssembly` | Move |
| `editor#IqujiRichTextContent` | `editor/rich-text#IqujiRichTextContent` | Move |
| `editor#IqujiRichTextEditor` | `editor/rich-text#IqujiRichTextEditor` | Move |
| `editor#IqujiRichTextEditorProps` | `editor/rich-text#IqujiRichTextEditorProps` | Move |
| `editor#IqujiRichTextOptions` | `editor/rich-text#IqujiRichTextOptions` | Move |
| `editor#IqujiRichTextToolbar` | `editor/rich-text#IqujiRichTextToolbar` | Move |
| `editor#IqujiRichTextToolbarProps` | `editor/rich-text#IqujiRichTextToolbarProps` | Move |
| `editor#IqujiTextEditor` | `editor/text#IqujiTextEditor` | Move |
| `editor#IqujiTextEditorProps` | `editor/text#IqujiTextEditorProps` | Move |
| `editor#IqujiTextPreset` | `editor/text#IqujiTextPreset` | Move |
| `editor#IqujiTextSelection` | `editor/text#IqujiTextSelection` | Move |
| `editor#createRichTextPreset` | `editor/rich-text#createIqujiRichTextPreset` | Rename |
| `editor#editorHighlightCss` | `editor/rich-text#getIqujiEditorHighlightCss` | Rename |
| `editor#formatEditorText` | `editor/text#formatIqujiEditorText` | Rename |
| `editor#isEditorColor` | `editor/rich-text#isIqujiEditorColor` | Rename |
| `editor#isEditorHighlightColor` | `editor/rich-text#isIqujiEditorHighlightColor` | Rename |
| `editor#isFormattablePreset` | `editor/text#isIqujiFormattablePreset` | Rename |
| `editor#renderEditorMarkdown` | `editor/text#renderIqujiEditorMarkdown` | Rename |
| `editor#textPresetExtensions` | `editor/text#createIqujiTextPresetExtensions` | Rename |
| `editor#tomlDiagnostics` | `editor/text#getIqujiTomlDiagnostics` | Rename |
| `editor#useIqujiRichTextEditor` | `editor/rich-text#useIqujiRichTextEditor` | Move |
| `editor#yamlDiagnostics` | `editor/text#getIqujiYamlDiagnostics` | Rename |
| `editor/text#IqujiEditorLayout` | `editor#IqujiEditorLayout` | Move |
| `editor/text#IqujiEditorLayoutProps` | `editor#IqujiEditorLayoutProps` | Move |
| `editor/text#IqujiEditorViewport` | `editor#IqujiEditorViewport` | Move |
| `editor/text#IqujiEditorViewportProps` | `editor#IqujiEditorViewportProps` | Move |
| `editor/text#formatEditorText` | `editor/text#formatIqujiEditorText` | Rename |
| `editor/text#isFormattablePreset` | `editor/text#isIqujiFormattablePreset` | Rename |
| `editor/text#textPresetExtensions` | `editor/text#createIqujiTextPresetExtensions` | Rename |
| `editor/text#tomlDiagnostics` | `editor/text#getIqujiTomlDiagnostics` | Rename |
| `editor/text#yamlDiagnostics` | `editor/text#getIqujiYamlDiagnostics` | Rename |
