# @iquji-community/web-theme

[简体中文](README.zh-CN.md)

Design tokens and a React provider with 16 presets. Each supports light, dark and system modes.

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

## Tokens

The stylesheets, JSON, motion and terminal defaults come from `theme/src/tokens.ts` and `theme/src/presets.ts`. Run `bun run generate` in the theme package after editing either file. Apps import `@iquji-community/web-theme/tokens.css` before other stylesheets. Tools can read `@iquji-community/web-theme/tokens.json`. Import `IQUJI_TOKENS` and the `IqujiTokenName` type from `@iquji-community/web-theme/tokens` for TypeScript access.

| Group | Representative tokens |
| --- | --- |
| Surfaces | `--iquji-color-canvas`, `--iquji-color-surface`, `--iquji-color-surface-raised`, `--iquji-color-surface-muted`, `--iquji-color-surface-hover`, `--iquji-color-overlay` and `--iquji-appearance-surface-*` semantic aliases |
| Text and borders | `--iquji-color-text`, `--iquji-color-muted`, `--iquji-color-subtle`, `--iquji-color-inverse-text`, `--iquji-color-border`, `--iquji-color-border-strong`, `--iquji-color-control-border`, `--iquji-color-control-hover-border`, `--iquji-color-control-focus-border`, `--iquji-control-focus-shadow` |
| Accent and action | `--iquji-color-accent`, `--iquji-color-accent-strong`, `--iquji-color-accent-contrast`, `--iquji-color-accent-soft`, `--iquji-color-action-primary`, `--iquji-color-action-primary-hover`, `--iquji-color-action-danger`, `--iquji-color-action-danger-hover`, `--iquji-color-action-contrast` |
| Status and disabled | `--iquji-color-neutral-{fill,text}`, `--iquji-color-{info,positive,warning,critical}-{fill,text,border}`, `--iquji-color-disabled-{fill,text}` |
| Selection, highlights and terminal | `--iquji-color-selection`, `--iquji-color-highlight-{yellow,green,blue,purple,pink}`, `--iquji-color-terminal-{bg,text,border,cursor,selection}` |
| Typography | `--iquji-font-sans`, `--iquji-font-heading`, `--iquji-font-mono`, `--iquji-font-size-{micro,caption,body-sm,body-md,body-lg,title-sm,title-md,title-lg,display-sm..display-2xl}`, `--iquji-line-height-*`, `--iquji-font-weight-{regular,medium,semibold,bold}` |
| Spacing and control heights | `--iquji-space-0-5` … `--iquji-space-16` (4px base with 2px half steps), `--iquji-density-space-*`, `--iquji-density-control-height*`, control padding, group and section gaps, table row height and navigation row height |
| Radius | `--iquji-radius-{xs,sm,md,lg,xl,2xl,pill,circle}`, role aliases `--iquji-radius-control` (8px), `--iquji-radius-panel` (12px), `--iquji-radius-overlay` (16px) |
| Elevation and layers | `--iquji-shadow-{surface,control,raised,overlay,modal,edge-start,edge-end}`, `--iquji-z-{content,sticky,shell,chrome,skip-link,window,popover,toast}`, `--iquji-blur-{sm,md,lg,xl}` |
| Motion and focus | `--iquji-motion-{control,overlay,route}`, `--iquji-ease-{standard,enter,exit}`, `--iquji-focus-ring` |

## Presets and color modes

`IQUJI_THEME_PRESETS` lists all IDs of type `IqujiThemePreset`. Validate external input with `parseIqujiThemePreset(value)`, which returns `undefined` for unknown IDs. `IQUJI_TOKENS.presets[id]` provides `zh` and `en` labels plus `light` and `dark` token overrides.

| Option | Default | Runtime example | Storage key | Root attribute |
| --- | --- | --- | --- | --- |
| `preset` | `iquji` | `setPreset("linear")` | `presetStorageKey` | `data-preset` |
| `defaultMode` | `system` | `setMode("dark")` | `storageKey` | `data-theme` |
| `density` | `standard` | `setDensity("compact")` | `densityStorageKey` | `data-density` |

`useIqujiTheme()` returns `preset`, `mode`, `resolvedTheme`, `density`, `appearance` and their setters for configurable preferences. `system` tracks OS changes. Both `resolvedTheme` and `data-theme` are `light` or `dark`. Supply distinct optional storage keys to persist each preference independently.

CSS-only pages can set the attributes directly on `<html>`. Omitting `data-theme` follows the OS. Reduced motion shortens durations to `0.01ms`. Both glass presets support reduced transparency.

For server rendering, place `IqujiThemePrepaintScript` before stylesheets and scripts in the document head or use `createIqujiThemePrepaintScript`. Match the provider’s initial options and storage keys to prevent a flash. Pass `nonce` if required by your Content Security Policy.

## Local themes

`IqujiThemeScope` applies a preset, mode, density and appearance locally. Omit `preset` to inherit the parent context’s preset. It leaves the document root and browser storage untouched. Aliases resolve again at each scope. For portaled overlays, pass the container ref to the `container` prop of `IqujiOverlayScopeProvider` from `@iquji-community/web-component` so overlays inherit the local variables.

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

## Density

Set `density="compact"`, `"standard"` or `"spacious"` on `IqujiThemeProvider`, or set the matching `data-density` on `<html>`, to switch spacing scales, control padding and heights, table row heights and navigation row heights together. Standard mode uses 44px controls and rows, compact mode uses 36px, and spacious mode uses 52px. `setDensity()` switches at runtime and `densityStorageKey` can persist the choice. Components that consume density tokens update together. The desktop workbench can override individual dimensions in its own region.

## Optional appearance extensions

The base package includes all 16 presets. To add the independent flat or frosted extension, install `@iquji-community/web-theme-appearance` and import a stylesheet from the app entry point. The base theme can still be used on its own.

```sh
npm install @iquji-community/web-theme @iquji-community/web-theme-appearance
```

```ts
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-theme-appearance/frosted.css";

document.documentElement.dataset.appearance = "frosted";
```

For a flat appearance, import `@iquji-community/web-theme-appearance/flat.css` and set `data-appearance="flat"`. Without an extension, override `--iquji-appearance-*`, radius, shadow and blur tokens directly.

## Overriding tokens

The primary action defaults to `#8c1c21`. Load the following rules after the theme stylesheet to customize a local brand. Replace `.brand-scope` with `:root` for an app-wide theme. Check accent and action colors with their text colors in both modes. Body text needs at least 4.5:1 contrast.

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
