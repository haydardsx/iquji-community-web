# Workbench and windows

Use `IqujiAppShell` for a scrolling page. Choose `IqujiWorkbench` when reviewers need to keep a document list, text and notes in view and scroll them independently. Use `IqujiSplitView` on its own for resizable panes.

## Embed a document review area

Give the parent a height. The default `heightMode="container"` fills that parent. Use `"viewport"` for a workbench that occupies the whole viewport.

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiWorkbench } from "@iquji-community/web-component/workbench";

export default function Review() {
  return (
    <div style={{ height: 360 }}>
      <IqujiWorkbench
        heightMode="container"
        labels={{
          navigation: "Documents",
          primary: "Document text",
          secondary: "Review notes",
          documents: "Open notes",
          skipToContent: "Skip to document text",
          resizeNavigation: "Resize document list",
          resizeSecondary: "Resize review notes",
          focusPrimary: "Show document text only",
          focusSecondary: "Show review notes only",
          restore: "Restore layout",
        }}
        navigation="Meeting notes"
        primary="Discuss the first draft next Wednesday."
        secondary={{
          kind: "documents",
          tabs: [
            { id: "date", label: "Date", content: "Please include the date." },
            { id: "owner", label: "Owner", content: "Who will lead?" },
          ],
        }}
      />
    </div>
  );
}
```

Replace the sample text with your own components. Put global destinations in `rail`, the current collection in `navigation` and task actions in `toolbar`. Choose one of two forms for `secondary`.

- For a single panel, pass `{ kind: "content", content: <Notes /> }`.
- For tabs, use `kind: "documents"` and give each document a stable `id`. Pair `activeId` with `onActiveChange` to control selection. In `onClose`, handle unsaved changes and remove the document from your list. Disabled tabs cannot be selected or closed.

## Check the layout at narrower widths

| Pane | Initial width | Normal range |
| --- | --- | --- |
| Document list | 240px | 180–420px |
| Document text | Remaining space | Preferred minimum of 480px |
| Review notes | 420px | 280–640px |

Narrow the split view to 940px. The three panes now occupy 180, 480 and 280px. Keep narrowing it. The notes collapse first, then the document list. Use the toolbar buttons to open either pane temporarily. Below 480px the text pane shrinks with the container. Widen the view again and check that the preferred widths return.

The `primary` view hides the secondary pane and keeps navigation available. The `split` view allows both work areas to appear together. `focus-primary` and `focus-secondary` show one pane at a time without requesting OS fullscreen. With no secondary pane, `split` and `focus-secondary` fall back to `primary`.

## Save layouts and drafts

- **Save preferences.** Set an initial layout with `defaultValue` or control it with `value` and `onChange`. Persist the state returned by `onChange`. Before restoring it, check the data version, verify widths are finite and positive, and confirm the panes still exist.
- **Read actual widths.** `onLayoutChange` reports current pane widths. Collapsed panes report zero. Use these values to size a chart or editor and keep them separate from saved preferences.
- **Keep drafts.** Hidden panes and inactive tabs stay mounted by default. When using `unmountOnHide` to release resources, keep drafts outside the view.

## Check keyboard access

Tab to a separator. Press the arrow keys to resize, Home or End to reach the current limits, or double-click to restore the initial width. Collapsing a pane should return focus to its toggle. Closing the current tab should focus an adjacent enabled tab.

Label regions and actions in the current language. Limit shortcuts to the workspace and exclude editable content, terminal input and composition events.

## Integrate desktop window controls

Import `IqujiWindowTitleBar` from `@iquji-community/web-component/window` and pass it to `titleBar`. Set `windowControlsPlacement` to `"start"` or `"end"` and reserve native control space with `windowControlsSpace`. When enabling `dragRegion`, keep clickable controls outside the drag area by using `actions` or `windowControls`.

The application uses the host to implement window commands, system menus, global shortcuts and native dialogs.
