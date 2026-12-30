# @iquji-community/web-component

[简体中文](README.zh-CN.md)

React components for forms, tables, dialogs, navigation and logs.

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-component @iquji-community/web-theme
```

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiButton } from "@iquji-community/web-component";

export function SaveButton() {
  return <IqujiButton type="submit">Save</IqujiButton>;
}
```

Keep the button label stable while `loading` is true. Announce progress and the result in a nearby status region. Use a visible `title` for dialogs and drawers when possible. For an untitled drawer, name the panel and its close action separately.

```tsx
<IqujiDrawer open={open} onOpenChange={setOpen} aria-label="Preview" closeLabel="Close preview">
  {content}
</IqujiDrawer>
```

## Choose the smallest entry

Import common controls and IqujiNavigationRail from the root. Import IqujiPageHeader and form, settings and search combinations from `/patterns`. Use `/layouts` for IqujiAppShell or IqujiSettingsLayout. Import IqujiWorkbench, IqujiSplitView and IqujiDocumentTabs from `/workbench`. Add optional window decorations from `/window` and log display from `/log-viewer`. Install @tanstack/react-table 8.21.3 for `/data-table`.

Use `IqujiTree` for folders and `IqujiTreeList` for descriptions, status and row actions. Both come from the root. For sortable columns use `IqujiTreeTable` from `/data-table`. All three accept `items`, `getId`, `getLabel` and `getChildren`. Keep IDs unique across the tree.

Use styles.css for everything or core.css plus the corresponding domain styles, such as patterns.css or workbench.css. Load theme tokens first. Use IqujiThemeScope for local preferences. Mount overlays inside that scope. Give icon actions an accessible label and preserve keyboard focus when closing controls.

Read the installed design.json for signatures, migration, page patterns and the workbench guide. The [review example](https://community-web.iquji.com/review-full) demonstrates controlled layout and local drafts.
