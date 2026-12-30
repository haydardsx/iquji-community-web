# Upgrading to 1.2.0

## From 1.1.1

Upgrade all ten packages together. Existing imports, controlled values, callbacks and preset IDs remain valid. A titleless `IqujiDrawer` accepts an optional `aria-label`. Give its close action a `closeLabel`. Keep the visible title when one exists.

Type sizes now use rem. At the default 16px root they retain their previous size. If the application changes the root size, review navigation, fields and text wrapping. Read the element’s computed font size when measuring pixels. Export saved appearance CSS again to include forced color and transparency fallbacks. Upgrade the theme even when using the standalone frosted appearance.

## From 1.0.0

Upgrade all Community Web packages together. Existing imports remain valid. The 16 presets ship in `@iquji-community/web-theme`. Keep importing `tokens.css` and use `preset="linear"` on `IqujiThemeProvider` or `IqujiThemeScope` to change the default `iquji` style. Read `IQUJI_THEME_PRESETS` for the IDs and validate saved values with `parseIqujiThemePreset`. Use the same `presetStorageKey` on the provider and prepaint script.

If a test fixture creates an `IqujiThemeContextValue` object, supply `preset` and `setPreset`. Callers of `useIqujiTheme()` receive both fields automatically.

## From 0.4.2 to 1.0.0

Upgrade all Community Web packages together. Import theme tokens once before styles. Keep the component styles.css for the whole library or start with core.css and add patterns.css, layouts.css, workbench.css, window.css, data-table.css and log-viewer.css as needed. Install @tanstack/react-table 8.21.3 when using DataTable. Theme appearance uses the web-theme-appearance package.

## Components

Use IqujiBadge with success and danger for the former positive and critical tones. Map page heading kicker, summary and aside to IqujiPageHeader eyebrow, description and actions. Retain title and titleId. Use one of navigation and navigationGroups on IqujiAppShell. Import settings controls and dialogs from patterns and their page shells from layouts. Use IqujiTone for progress and timelines.

## Workbench

Replace the old center and left slots with primary and navigation. Move history buttons into toolbar, window actions into titleBar and status into statusBar. Replace fullscreen flags with one view. Discard conflicting stored flags and restore validated preferences. Move secondary documents into the discriminated documents branch. The application supplies tab close and add handlers.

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

## Engines and infrastructure

Import editor layout and viewport from the root. Move text editing, presets, Markdown and diagnostics to text and rich content, extensions and toolbars to rich-text. Keep custom colors in the content. Server Markdown renders escaped text before hydration.

Replace the network terminal adapter with createIqujiTerminalConnection from web-terminal/transport. Inject application framing through initialize and resize. Prefer a local connect callback for examples. Use initialLocale with an explicit fallback and enable document language updates only at the root. Supply one query client per request.

## CSS and discovery

Use action-primary for fills, accent for readable emphasis and focus for keyboard outlines. Review custom selectors against the new workbench, split-view, document-tabs and window-title-bar classes. Keep local portals within the themed host. Read the installed design.json for the matching version, exported names and guide locations.

## Changed exports

| 0.4.2 | 1.0.0 | Change |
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
