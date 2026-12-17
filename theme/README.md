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

The stylesheets, JSON, motion and terminal defaults come from `theme/src/tokens.ts`. Maintainers run `bun run generate` in the theme package after editing it. Apps import `@iquji-community/web-theme/tokens.css` before other stylesheets. Tools can read `@iquji-community/web-theme/tokens.json`. Import `IQUJI_TOKENS` and the `IqujiTokenName` type from `@iquji-community/web-theme/tokens` for TypeScript access.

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

`IqujiThemeProvider` accepts `defaultMode` (`"light"`, `"dark"` or `"system"`, default `"system"`), `density` (`"compact"`, `"standard"` or `"spacious"`, default `"standard"`), and optional `storageKey` and `densityStorageKey` values. The app supplies these keys to persist the mode and density separately. The provider writes the resolved theme to `data-theme`, the density to `data-density`, and `colorScheme` to `<html>`. `useIqujiTheme()` returns `{ mode, resolvedTheme, density, appearance, setMode, setDensity, setAppearance }`.

To avoid a first-frame flash in server-rendered or code-split apps, render `IqujiThemePrepaintScript` (or use `createIqujiThemePrepaintScript`) in the document head with the same `defaultMode`, `density`, `storageKey` and `densityStorageKey` as the provider, before stylesheets and the app bundle. Pass `nonce` when your Content Security Policy requires it.

## Local themes

`IqujiThemeScope` applies mode, density and appearance to a local container. It leaves the document root and browser storage untouched. Aliases resolve again at each scope. For portaled overlays, pass the container ref to the `container` prop of `IqujiOverlayScopeProvider` from `@iquji-community/web-component` so overlays inherit the local variables.

```tsx
import { IqujiThemeScope } from "@iquji-community/web-theme";
import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return (
    <IqujiThemeScope defaultMode="dark" density="compact" className="brand-scope">
      {children}
    </IqujiThemeScope>
  );
}
```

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
