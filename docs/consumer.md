# Designing pages

Consider a document list. Readers need to know which documents they are viewing before they filter, open or create one. Put the title, scope and “New document” in the header. Keep search near its results. When a filter has no matches, offer “Clear filters” in place.

## Start with the task

1. **Identify the current object.** Use `IqujiPageHeader` for the title, essential status and main action. Skip the subtitle when the title stands on its own.
2. **Keep conditions beside results.** Place search, filters and the count above the list. Retain rows during refresh so people can keep reading.
3. **Place actions by frequency.** Keep frequent actions beside their object. Put occasional commands in a menu and show bulk actions after selection.
4. **Explain risk separately.** The default brand color is `#8c1c21`. Give destructive actions explicit labels and explain the consequence before using a danger button for final confirmation.

## Choose a control

| Task | Control | Example |
| --- | --- | --- |
| Change the current content | Button | Save a draft |
| Go to another page | Link or button link | View version history |
| Select one of a few values | Segmented control | Sort by name or date |
| Change the view in one area | Tabs | Switch between text and revisions |
| Switch among closable documents | Document tabs | Review two drafts |
| Navigate folders and files | Directory tree | Expand a folder to find a draft |
| Read descriptions of nested items | Tree list | Read summaries and modification dates |
| Compare nested records by column | Tree table | Compare sizes and statuses within a folder |

## Mandatory behavior

- Use public imports. Pair each controlled value with its change callback or supply an uncontrolled default. The host owns routing, permissions, persistence, content and native window operations.
- Give each field a visible label and associate instructions and errors with the control. Label icon buttons with an action and target such as “Close draft”.
- Complete the task with Tab and Shift+Tab. Keep focus visible, exclude hidden content from the sequence and return focus to an available control after dismissal.
- Pair status colors with words. Offer recovery after failure and retain input after a failed save. Respect reduced motion preferences.
- Check contrast on rendered backgrounds. Use at least 4.5∶1 for ordinary text and 3∶1 for essential control boundaries and focus indicators.

## Recommended composition

Start with 14–16px body text and a 4px spacing rhythm. Keep related items closer together than separate groups. Establish sections with headings, spacing and dividers. Reserve panels for content that needs a distinct boundary and avoid nesting them.

Give each decision one primary action. Reserve badges for changes that deserve attention. Keep one main scrolling region for ordinary pages. Workbench panes may scroll independently.

## Customization

Import theme tokens before component styles. Use `IqujiThemeProvider` for document preferences. For an embedded region, use `IqujiThemeScope` and point `IqujiOverlayScopeProvider` to a host inside the same theme.

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiThemeScope } from "@iquji-community/web-theme";
import { IqujiButton } from "@iquji-community/web-component";

export default function Example() {
  return (
    <IqujiThemeScope data-brand="example" density="compact">
      <IqujiButton>Save draft</IqujiButton>
    </IqujiThemeScope>
  );
}
```

Compact, standard and spacious controls measure 36, 44 and 52px respectively. Set color mode, density and surface appearance independently. The following overrides change the brand and radius only inside `data-brand="example"`.

```css
[data-brand="example"] {
  --iquji-color-action-primary: #2457a7;
  --iquji-color-action-primary-hover: #1d4688;
  --iquji-color-accent: #2457a7;
  --iquji-color-accent-soft: #eaf1ff;
  --iquji-color-focus: #2457a7;
  --iquji-radius-md: 8px;
}
[data-brand="example"][data-theme="dark"] {
  --iquji-color-accent: #a9caff;
  --iquji-color-accent-soft: #182e4b;
  --iquji-color-focus: #a9caff;
}
```

## Use the same appearance in your app

Open **Appearance** in the site header. Choose a starting style and adjust the brand color, corners, shadows and density. Use **Copy CSS** and load the resulting stylesheet after the theme and component styles. The presets live only on the docs site. No additional packages or site scripts are required.

The selectors cover the root and every `IqujiThemeScope`. To style one area, replace `:is(:root, [data-iquji-theme-scope])` in the selectors with `[data-brand="example"]` as above and mount overlays inside that scope. Replace the entire block when switching styles. Remove it to restore the defaults.

Areas with `density="compact"` or `density="spacious"` keep their own control heights and spacing. Set the area's `density` to `"standard"` to let the copied variables determine the density.

Use `--iquji-control-shadow` for buttons, `--iquji-field-shadow` for inputs and `--iquji-surface-sheen` and `--iquji-surface-backdrop-filter` for panels. The tool adjusts the lightness of button backgrounds and links for readability. Check both color modes and reduced transparency in the application.

## Application decisions

Check primary and destructive actions in both color modes. Narrow the window and try long titles. Confirm that commands and overlays remain accessible. Review default, hover, keyboard focus, active, selected, disabled, loading, invalid, success, empty, failure and refresh states. Use the installed package's `design.json` to locate the matching public API and local guides.
