# @iquji-community/web-theme

[简体中文](README.zh-CN.md)

CSS tokens, a React theme provider and light, dark and system modes.

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-theme
```

```tsx
import "@iquji-community/web-theme/tokens.css";
import { IqujiThemeProvider } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Theme({ children }: { children: ReactNode }) {
  return <IqujiThemeProvider defaultMode="system">{children}</IqujiThemeProvider>;
}
```

## Tokens

`@iquji-community/web-theme/tokens.css` is the single source of the Community Web visual system. Import it once before the component, editor and terminal stylesheets. Those stylesheets consume these tokens, so overriding a token restyles every surface that uses it.

| Group | Representative tokens |
| --- | --- |
| Surfaces | `--iquji-color-canvas`, `--iquji-color-surface`, `--iquji-color-surface-raised`, `--iquji-color-surface-muted`, `--iquji-color-surface-hover`, `--iquji-color-overlay` and `--iquji-appearance-surface-*` semantic aliases |
| Text and borders | `--iquji-color-text`, `--iquji-color-muted`, `--iquji-color-subtle`, `--iquji-color-inverse-text`, `--iquji-color-border`, `--iquji-color-border-strong`, `--iquji-color-control-border`, `--iquji-color-control-hover-border`, `--iquji-color-control-focus-border`, `--iquji-control-focus-shadow` |
| Accent and action | `--iquji-color-accent`, `--iquji-color-accent-strong`, `--iquji-color-accent-contrast`, `--iquji-color-accent-soft`, `--iquji-color-action-primary`, `--iquji-color-action-primary-hover`, `--iquji-color-action-danger`, `--iquji-color-action-danger-hover`, `--iquji-color-action-contrast` |
| Status and disabled | `--iquji-color-neutral-{fill,text}`, `--iquji-color-{info,positive,warning,critical}-{fill,text,border}`, `--iquji-color-disabled-{fill,text}` |
| Selection, highlights and terminal | `--iquji-color-selection`, `--iquji-color-highlight-{yellow,green,blue,purple,pink}`, `--iquji-color-terminal-{bg,text,border,cursor,selection}` |
| Typography | `--iquji-font-sans`, `--iquji-font-mono`, `--iquji-font-size-{micro,caption,body-sm,body-md,body-lg,title-sm,title-md,title-lg,display-sm..display-2xl}`, `--iquji-line-height-*`, `--iquji-font-weight-{regular,medium,semibold,bold}` |
| Spacing and control heights | `--iquji-space-0-5` … `--iquji-space-16` (4px base with 2px half steps), `--iquji-density-space-*`, `--iquji-density-control-height*`, control padding, group and section gaps, table row height and navigation row height |
| Radius | `--iquji-radius-{xs,sm,md,lg,xl,2xl,pill,circle}`, role aliases `--iquji-radius-control` (8px), `--iquji-radius-panel` (12px), `--iquji-radius-overlay` (16px) |
| Elevation and layers | `--iquji-shadow-{surface,control,raised,overlay,modal,edge-start,edge-end}`, `--iquji-z-{content,sticky,shell,chrome,skip-link,window,popover,toast}`, `--iquji-blur-{sm,md,lg,xl}` |
| Motion and focus | `--iquji-motion-{control,overlay,route}`, `--iquji-ease-{standard,enter,exit}`, `--iquji-focus-ring` |

The light values live on `:root`. Dark overrides live under `:root[data-theme="dark"]` and under `@media (prefers-color-scheme: dark)` for `:root:not([data-theme])`; both dark blocks define the same token names. Action and terminal tokens keep the same values in both modes; disabled controls keep the same light-grey fill while their disabled text adjusts slightly for dark mode. Under `prefers-reduced-motion: reduce`, the motion durations collapse to `0.01ms`.

The base theme provides semantic tokens and a neutral default appearance. Flat and frosted styles are optional CSS extensions that can be imported independently. Apps can also install only this package and override the semantic tokens themselves.

The package tests assert that the published token groups exist, that body, status, accent and action color pairs keep at least 4.5:1 contrast in both themes, and that the explicit and system dark blocks provide the same token set.

## Theme modes

- `light` (default): `:root` supplies the light values and `color-scheme: light`.
- `dark`: set `data-theme="dark"` on `<html>`; the provider does this when the resolved theme is dark.
- `system`: `IqujiThemeProvider` resolves `prefers-color-scheme: dark` and follows changes while mounted. Without a provider, `tokens.css` also applies dark values under `@media (prefers-color-scheme: dark)` when `<html>` has no `data-theme`.

`IqujiThemeProvider` accepts `defaultMode` (`"light"`, `"dark"` or `"system"`, default `"system"`), `density` (`"compact"`, `"standard"` or `"spacious"`, default `"standard"`), and optional `storageKey` and `densityStorageKey` values. The app supplies these keys to persist the mode and density separately. The provider writes the resolved theme to `data-theme`, the density to `data-density`, and `colorScheme` to `<html>`. `useIqujiTheme()` returns `{ mode, resolvedTheme, density, setMode, setDensity }`.

To avoid a first-frame flash in server-rendered or code-split apps, render `IqujiThemePrepaintScript` (or use `createThemePrepaintScript`) in the document head with the same `defaultMode`, `density`, `storageKey` and `densityStorageKey` as the provider, before stylesheets and the app bundle. Pass `nonce` when your Content Security Policy requires it.

## Density

Set `density="compact"`, `"standard"` or `"spacious"` on `IqujiThemeProvider`, or set the matching `data-density` on `<html>`, to switch spacing scales, control padding and heights, table row heights and navigation row heights together. Standard mode uses 44px controls and rows, compact mode uses 36px, and spacious mode uses 52px. `setDensity()` switches at runtime and `densityStorageKey` can persist the choice. Components that consume density tokens update together; the desktop workbench can override individual dimensions in its own region.

To use an optional appearance extension, install `@iquji-community/web-theme-appearance` and import a stylesheet from the app entry point. The base theme can still be used on its own.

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

Import `tokens.css` first, then declare overrides in your own stylesheet. Override at `:root` for the whole app, or on a local container to scope a theme. This example retunes the accent, control radius, base spacing step and body size:

```css
/* App-wide: overrides the light defaults. */
:root {
  --iquji-color-accent: #2f6feb;
  --iquji-color-accent-contrast: #ffffff;
  --iquji-radius-control: 6px;
  --iquji-space-4: 12px;
  --iquji-font-size-body-md: 15px;
}

/* The dark block has higher specificity than a plain :root rule; add dark values too. */
:root[data-theme="dark"] {
  --iquji-color-accent: #7aa7ff;
}

/* Local container: descendants inherit these values in light and dark. */
.brand-scope {
  --iquji-color-accent: #2f6feb;
  --iquji-color-accent-contrast: #ffffff;
  --iquji-radius-control: 6px;
  --iquji-space-4: 12px;
  --iquji-font-size-body-md: 15px;
}
```

- `:root[data-theme="dark"]` (and the system-mode dark block) outranks a plain `:root` override, so an app-wide value that must apply in dark mode also needs a dark declaration, or a scoped container. Set `data-theme` through the provider or explicitly to keep dark overrides deterministic.
- Radius aliases (`--iquji-radius-control`, `--iquji-radius-panel`, `--iquji-radius-overlay`) resolve where they are declared in `:root`. At `:root`, overriding `--iquji-radius-md` also updates `--iquji-radius-control`; inside a scoped container, override the alias itself because the inherited alias is already resolved.
- When changing `--iquji-color-accent` or the action colors, update the matching contrast tokens (`--iquji-color-accent-contrast`, `--iquji-color-action-contrast`) and verify 4.5:1 contrast in both modes. The example sets `--iquji-color-accent-contrast: #ffffff` because `#2f6feb` needs white text on accent marks in dark mode. `--iquji-color-accent-strong` controls accent text (text buttons, kickers), so override it alongside `--iquji-color-accent` if text accents should follow. The built-in tests cover the shipped values only.
- Spacing, radius and body-size tokens reach components that consume them; spacing tokens cover the scale rather than every historical literal, so verify tight controls after changing a spacing value.
