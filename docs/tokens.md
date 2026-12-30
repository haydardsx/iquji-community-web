# Design token reference

Generated from `theme/src/tokens.ts`. Load `@iquji-community/web-theme/tokens.css` before component styles and brand overrides. Tools can read `@iquji-community/web-theme/tokens.json` or import `IQUJI_TOKENS` and the `IqujiTokenName` type from `@iquji-community/web-theme/tokens`.

The defaults use light mode, standard density and the base appearance. Values preserve CSS references. When customizing a brand, check primary actions with their text color. Aim for at least 4.5:1 for body text and 3:1 for focus rings against adjacent surfaces.

## Actions and emphasis

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-accent` | `#8c1c21` |
| `--iquji-color-accent-strong` | `#721317` |
| `--iquji-color-accent-contrast` | `#ffffff` |
| `--iquji-color-accent-soft` | `#faedec` |
| `--iquji-color-action-primary` | `#8c1c21` |
| `--iquji-color-action-primary-hover` | `#721317` |
| `--iquji-color-action-danger` | `#b31e31` |
| `--iquji-color-action-danger-hover` | `#951629` |
| `--iquji-color-action-contrast` | `#ffffff` |

## Feedback and disabled states

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-neutral-fill` | `#eceef1` |
| `--iquji-color-neutral-text` | `#5f646d` |
| `--iquji-color-info-fill` | `#e7f0ff` |
| `--iquji-color-info-text` | `#174f9b` |
| `--iquji-color-info-border` | `#b8cef0` |
| `--iquji-color-positive-fill` | `#dff2e7` |
| `--iquji-color-positive-text` | `#17623c` |
| `--iquji-color-positive-border` | `#b9ddc8` |
| `--iquji-color-warning-fill` | `#fff3d6` |
| `--iquji-color-warning-text` | `#755000` |
| `--iquji-color-warning-border` | `#e8d5a3` |
| `--iquji-color-critical-fill` | `#ffe9e7` |
| `--iquji-color-critical-text` | `#8e2029` |
| `--iquji-color-critical-border` | `#e6babc` |
| `--iquji-color-disabled-fill` | `#e4e6e9` |
| `--iquji-color-disabled-text` | `#585f69` |

## Focus and control boundaries

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-control-border` | `#767e89` |
| `--iquji-color-control-hover-border` | `#525b67` |
| `--iquji-color-control-focus-border` | `#8c1c21` |
| `--iquji-control-focus-shadow` | `0 0 0 1px var(--iquji-color-focus)` |
| `--iquji-focus-offset` | `2px` |
| `--iquji-focus-offset-wide` | `3px` |
| `--iquji-focus-ring` | `2px solid var(--iquji-color-focus)` |
| `--iquji-color-focus` | `#8c1c21` |

## Text selection and highlights

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-selection` | `rgb(140 28 33 / 18%)` |
| `--iquji-color-highlight-yellow` | `#fef08a` |
| `--iquji-color-highlight-green` | `#bbf7d0` |
| `--iquji-color-highlight-blue` | `#bfdbfe` |
| `--iquji-color-highlight-purple` | `#ddd6fe` |
| `--iquji-color-highlight-pink` | `#fbcfe8` |

## Terminal

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-terminal-bg` | `#101216` |
| `--iquji-color-terminal-text` | `#e1e4ea` |
| `--iquji-color-terminal-border` | `#2f333c` |
| `--iquji-color-terminal-cursor` | `#e4515d` |
| `--iquji-color-terminal-selection` | `rgb(228 81 93 / 35%)` |
| `--iquji-font-size-terminal` | `var(--iquji-font-size-body-md)` |

## Surfaces, text and dividers

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-canvas` | `#f8f9f7` |
| `--iquji-color-surface` | `#ffffff` |
| `--iquji-color-surface-raised` | `#ffffff` |
| `--iquji-color-surface-muted` | `#f5f5f4` |
| `--iquji-color-surface-hover` | `#eff0ef` |
| `--iquji-color-text` | `#222428` |
| `--iquji-color-muted` | `#5a5f68` |
| `--iquji-color-subtle` | `#666b74` |
| `--iquji-color-inverse-text` | `#ffffff` |
| `--iquji-color-border` | `rgb(0 0 0 / 6%)` |
| `--iquji-color-border-strong` | `rgb(0 0 0 / 12%)` |
| `--iquji-color-sidebar` | `#191b20` |
| `--iquji-color-sidebar-active` | `#2b2e35` |
| `--iquji-color-overlay` | `rgb(20 22 26 / 52%)` |

## Typography

| CSS variable | Declared value |
| --- | --- |
| `--iquji-font-sans` | `Inter, ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif` |
| `--iquji-font-heading` | `var(--iquji-font-sans)` |
| `--iquji-font-mono` | `"SFMono-Regular", Consolas, "Liberation Mono", monospace` |
| `--iquji-line-height-tight` | `1.4` |
| `--iquji-line-height-normal` | `1.6` |
| `--iquji-line-height-relaxed` | `1.75` |
| `--iquji-tracking-label` | `0.04em` |
| `--iquji-tracking-title` | `-0.025em` |
| `--iquji-tracking-display` | `-0.04em` |
| `--iquji-tracking-body` | `-0.01em` |
| `--iquji-font-size-micro` | `0.6875rem` |
| `--iquji-font-size-caption` | `0.75rem` |
| `--iquji-font-size-body-sm` | `0.8125rem` |
| `--iquji-font-size-body-md` | `0.875rem` |
| `--iquji-font-size-body-lg` | `1rem` |
| `--iquji-font-size-title-sm` | `1.125rem` |
| `--iquji-font-size-title-md` | `1.3125rem` |
| `--iquji-font-size-title-lg` | `1.5rem` |
| `--iquji-font-size-display-sm` | `1.75rem` |
| `--iquji-font-size-display-md` | `2.125rem` |
| `--iquji-font-size-display-lg` | `2.625rem` |
| `--iquji-font-size-display-xl` | `3.5rem` |
| `--iquji-font-size-display-2xl` | `4rem` |
| `--iquji-line-height-micro` | `1.45` |
| `--iquji-line-height-caption` | `1.5` |
| `--iquji-line-height-body-sm` | `1.6` |
| `--iquji-line-height-body-md` | `1.6` |
| `--iquji-line-height-body-lg` | `1.6` |
| `--iquji-line-height-title-sm` | `1.4` |
| `--iquji-line-height-title-md` | `1.3` |
| `--iquji-line-height-title-lg` | `1.25` |
| `--iquji-line-height-display-sm` | `1.22` |
| `--iquji-line-height-display-md` | `1.18` |
| `--iquji-line-height-display-lg` | `1.12` |
| `--iquji-line-height-display-xl` | `1.08` |
| `--iquji-line-height-display-2xl` | `1.04` |
| `--iquji-font-weight-regular` | `400` |
| `--iquji-font-weight-medium` | `500` |
| `--iquji-font-weight-semibold` | `600` |
| `--iquji-font-weight-bold` | `700` |

## Icon sizes

| CSS variable | Declared value |
| --- | --- |
| `--iquji-icon-sm` | `16px` |
| `--iquji-icon-md` | `18px` |

## Spacing

| CSS variable | Declared value |
| --- | --- |
| `--iquji-space-0-5` | `2px` |
| `--iquji-space-1` | `4px` |
| `--iquji-space-1-5` | `6px` |
| `--iquji-space-2` | `8px` |
| `--iquji-space-2-5` | `10px` |
| `--iquji-space-3` | `12px` |
| `--iquji-space-3-5` | `14px` |
| `--iquji-space-4` | `16px` |
| `--iquji-space-4-5` | `18px` |
| `--iquji-space-5` | `20px` |
| `--iquji-space-6` | `24px` |
| `--iquji-space-7` | `28px` |
| `--iquji-space-8` | `32px` |
| `--iquji-space-9` | `36px` |
| `--iquji-space-10` | `40px` |
| `--iquji-space-12` | `48px` |
| `--iquji-space-14` | `56px` |
| `--iquji-space-16` | `64px` |

## Control sizes and density

| CSS variable | Declared value |
| --- | --- |
| `--iquji-density-scale` | `1` |
| `--iquji-density-space-0-5` | `calc(var(--iquji-space-0-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-1` | `calc(var(--iquji-space-1) * var(--iquji-density-scale))` |
| `--iquji-density-space-1-5` | `calc(var(--iquji-space-1-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-2` | `calc(var(--iquji-space-2) * var(--iquji-density-scale))` |
| `--iquji-density-space-2-5` | `calc(var(--iquji-space-2-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-3` | `calc(var(--iquji-space-3) * var(--iquji-density-scale))` |
| `--iquji-density-space-3-5` | `calc(var(--iquji-space-3-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-4` | `calc(var(--iquji-space-4) * var(--iquji-density-scale))` |
| `--iquji-density-space-4-5` | `calc(var(--iquji-space-4-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-5` | `calc(var(--iquji-space-5) * var(--iquji-density-scale))` |
| `--iquji-density-space-6` | `calc(var(--iquji-space-6) * var(--iquji-density-scale))` |
| `--iquji-density-space-7` | `calc(var(--iquji-space-7) * var(--iquji-density-scale))` |
| `--iquji-density-space-8` | `calc(var(--iquji-space-8) * var(--iquji-density-scale))` |
| `--iquji-density-space-9` | `calc(var(--iquji-space-9) * var(--iquji-density-scale))` |
| `--iquji-density-space-10` | `calc(var(--iquji-space-10) * var(--iquji-density-scale))` |
| `--iquji-density-space-12` | `calc(var(--iquji-space-12) * var(--iquji-density-scale))` |
| `--iquji-density-space-14` | `calc(var(--iquji-space-14) * var(--iquji-density-scale))` |
| `--iquji-density-space-16` | `calc(var(--iquji-space-16) * var(--iquji-density-scale))` |
| `--iquji-control-height` | `44px` |
| `--iquji-control-height-compact` | `36px` |
| `--iquji-density-control-height` | `var(--iquji-control-height)` |
| `--iquji-density-control-height-compact` | `var(--iquji-control-height-compact)` |
| `--iquji-density-space-control-inline` | `12px` |
| `--iquji-density-space-control-block` | `10px` |
| `--iquji-density-space-inline` | `12px` |
| `--iquji-density-space-group` | `16px` |
| `--iquji-density-space-section` | `24px` |
| `--iquji-density-table-row-min-height` | `44px` |
| `--iquji-density-navigation-row-height` | `44px` |

## Appearance and borders

| CSS variable | Declared value |
| --- | --- |
| `--iquji-appearance-surface` | `var(--iquji-color-surface)` |
| `--iquji-appearance-surface-raised` | `var(--iquji-color-surface-raised)` |
| `--iquji-appearance-surface-muted` | `var(--iquji-color-surface-muted)` |
| `--iquji-appearance-surface-hover` | `var(--iquji-color-surface-hover)` |
| `--iquji-appearance-border` | `var(--iquji-color-border)` |
| `--iquji-appearance-border-strong` | `var(--iquji-color-border-strong)` |
| `--iquji-blur-sm` | `blur(8px)` |
| `--iquji-blur-md` | `blur(16px)` |
| `--iquji-blur-lg` | `blur(24px)` |
| `--iquji-blur-xl` | `blur(32px)` |
| `--iquji-surface-backdrop-filter` | `none` |
| `--iquji-border-style` | `solid` |
| `--iquji-border-width` | `1px` |
| `--iquji-control-shadow` | `0 1px 2px rgb(27 17 19 / 12%), inset 0 1px 0 rgb(255 255 255 / 12%)` |
| `--iquji-control-outline-radius` | `var(--iquji-radius-control)` |
| `--iquji-control-pressed-shadow` | `inset 0 1px 3px rgb(0 0 0 / 15%)` |
| `--iquji-field-shadow` | `none` |
| `--iquji-control-sheen` | `none` |
| `--iquji-control-edge` | `transparent` |
| `--iquji-surface-sheen` | `none` |
| `--iquji-canvas-image` | `none` |

## Corners and elevation

| CSS variable | Declared value |
| --- | --- |
| `--iquji-radius-xs` | `4px` |
| `--iquji-radius-sm` | `6px` |
| `--iquji-radius-md` | `8px` |
| `--iquji-radius-lg` | `12px` |
| `--iquji-radius-xl` | `16px` |
| `--iquji-radius-2xl` | `20px` |
| `--iquji-radius-pill` | `9999px` |
| `--iquji-radius-circle` | `50%` |
| `--iquji-radius-control` | `var(--iquji-radius-md)` |
| `--iquji-radius-panel` | `var(--iquji-radius-lg)` |
| `--iquji-radius-overlay` | `var(--iquji-radius-xl)` |
| `--iquji-shadow-surface` | `0 1px 2px rgb(0 0 0 / 2%)` |
| `--iquji-shadow-control` | `0 1px 3px rgb(24 27 33 / 10%)` |
| `--iquji-shadow-edge-start` | `2px 0 6px rgb(0 0 0 / 5%)` |
| `--iquji-shadow-edge-end` | `-2px 0 6px rgb(0 0 0 / 5%)` |
| `--iquji-shadow-raised` | `0 4px 16px rgb(0 0 0 / 3%)` |
| `--iquji-shadow-overlay` | `0 2px 5px rgb(24 21 26 / 5%), 0 12px 32px rgb(24 21 26 / 9%)` |
| `--iquji-shadow-modal` | `0 3px 8px rgb(24 21 26 / 7%), 0 20px 56px rgb(24 21 26 / 12%)` |

## Motion

| CSS variable | Declared value |
| --- | --- |
| `--iquji-motion-spin` | `800ms` |
| `--iquji-motion-progress` | `1.25s` |
| `--iquji-motion-pulse` | `1.6s` |
| `--iquji-motion-notification` | `320ms` |
| `--iquji-ease-emphasized` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--iquji-motion-control` | `140ms` |
| `--iquji-motion-overlay` | `190ms` |
| `--iquji-motion-route` | `240ms` |
| `--iquji-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--iquji-ease-enter` | `cubic-bezier(0, 0, 0, 1)` |
| `--iquji-ease-exit` | `cubic-bezier(0.3, 0, 1, 1)` |

## Stacking order

| CSS variable | Declared value |
| --- | --- |
| `--iquji-z-local` | `2` |
| `--iquji-z-local-raised` | `3` |
| `--iquji-z-content` | `1` |
| `--iquji-z-sticky` | `10` |
| `--iquji-z-shell` | `20` |
| `--iquji-z-chrome` | `40` |
| `--iquji-z-skip-link` | `100` |
| `--iquji-z-window` | `1000` |
| `--iquji-z-popover` | `1200` |
| `--iquji-z-tooltip` | `1300` |
| `--iquji-z-toast` | `2100` |

## Workbench

| CSS variable | Declared value |
| --- | --- |
| `--iquji-workbench-toolbar-height` | `var(--iquji-density-control-height)` |
| `--iquji-workbench-divider-size` | `10px` |

## Mode and preference overrides

Each table lists only the declarations changed by that setting. Combine color mode, density and appearance independently. Set overrides on an `IqujiThemeScope` host to resolve aliases within that scope. The flat and frosted presets require the corresponding optional appearance stylesheets.

### Style presets

Set `preset` on `IqujiThemeProvider` or `IqujiThemeScope`. The root defaults to `iquji`. Inspect the light and dark overrides at `IQUJI_TOKENS.presets[id].light` and `.dark`.

| Style | ID | Primary action |
| --- | --- | --- |
| iquji | `iquji` | `#8c1c21` |
| Linear | `linear` | `#5155bb` |
| Glassmorphism | `glassmorphism` | `#8a5022` |
| Liquid glass | `liquid-glass` | `#095b94` |
| Aurora | `aurora` | `#076559` |
| Claymorphism | `claymorphism` | `#a13269` |
| Neumorphism | `neumorphism` | `#35578a` |
| Cyberpunk | `cyberpunk` | `#96306b` |
| Pixel | `pixel` | `#7443b4` |
| Y2K | `y2k` | `#852379` |
| Hand-drawn | `hand-drawn` | `#754421` |
| Dark luxury | `dark-luxury` | `#785423` |
| Bento | `bento` | `#365b20` |
| Neo-brutalism | `neo-brutalism` | `#124abb` |
| Swiss | `swiss` | `#bb251a` |
| Editorial | `editorial` | `#97391d` |

### Dark mode (`dark`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-color-canvas` | `#111216` |
| `--iquji-color-surface` | `#191b20` |
| `--iquji-color-surface-raised` | `#202228` |
| `--iquji-color-surface-muted` | `#22252b` |
| `--iquji-color-surface-hover` | `#292c33` |
| `--iquji-color-text` | `#f2f3f5` |
| `--iquji-color-muted` | `#b5bac3` |
| `--iquji-color-subtle` | `#8f959f` |
| `--iquji-color-inverse-text` | `#191b20` |
| `--iquji-color-border` | `rgb(255 255 255 / 6%)` |
| `--iquji-color-border-strong` | `rgb(255 255 255 / 12%)` |
| `--iquji-color-control-border` | `#7e8896` |
| `--iquji-color-control-hover-border` | `#a6b0bf` |
| `--iquji-color-control-focus-border` | `#ffaaa9` |
| `--iquji-color-sidebar` | `#111216` |
| `--iquji-color-sidebar-active` | `#292c33` |
| `--iquji-color-accent` | `#ff979a` |
| `--iquji-color-accent-strong` | `#ffb5b8` |
| `--iquji-color-accent-contrast` | `#17181c` |
| `--iquji-color-accent-soft` | `#3b2227` |
| `--iquji-color-selection` | `rgb(240 113 123 / 32%)` |
| `--iquji-color-highlight-yellow` | `#4d4214` |
| `--iquji-color-highlight-green` | `#1c4433` |
| `--iquji-color-highlight-blue` | `#1d3557` |
| `--iquji-color-highlight-purple` | `#382c5c` |
| `--iquji-color-highlight-pink` | `#52283a` |
| `--iquji-color-neutral-fill` | `#2b2e35` |
| `--iquji-color-neutral-text` | `#c7cbd2` |
| `--iquji-color-info-fill` | `#172b48` |
| `--iquji-color-info-text` | `#9fc4fa` |
| `--iquji-color-info-border` | `#2d5687` |
| `--iquji-color-positive-fill` | `#173529` |
| `--iquji-color-positive-text` | `#8dd9af` |
| `--iquji-color-positive-border` | `#2c6849` |
| `--iquji-color-warning-fill` | `#3b3017` |
| `--iquji-color-warning-text` | `#f1cc75` |
| `--iquji-color-warning-border` | `#745d27` |
| `--iquji-color-critical-fill` | `#402126` |
| `--iquji-color-critical-text` | `#f3a2a9` |
| `--iquji-color-critical-border` | `#7b3940` |
| `--iquji-color-disabled-fill` | `#33373f` |
| `--iquji-color-disabled-text` | `#a7aeb8` |
| `--iquji-color-overlay` | `rgb(0 0 0 / 68%)` |
| `--iquji-shadow-surface` | `0 1px 2px rgb(0 0 0 / 10%)` |
| `--iquji-shadow-control` | `0 1px 3px rgb(0 0 0 / 28%)` |
| `--iquji-shadow-edge-start` | `2px 0 6px rgb(0 0 0 / 18%)` |
| `--iquji-shadow-edge-end` | `-2px 0 6px rgb(0 0 0 / 18%)` |
| `--iquji-shadow-raised` | `0 4px 16px rgb(0 0 0 / 16%)` |
| `--iquji-shadow-overlay` | `0 10px 32px rgb(0 0 0 / 24%)` |
| `--iquji-shadow-modal` | `0 16px 48px rgb(0 0 0 / 30%)` |
| `--iquji-color-focus` | `#ffaaa9` |

### Compact density (`compact`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-density-scale` | `0.85` |
| `--iquji-control-height` | `36px` |
| `--iquji-control-height-compact` | `32px` |
| `--iquji-density-space-control-inline` | `8px` |
| `--iquji-density-space-control-block` | `6px` |
| `--iquji-density-space-inline` | `8px` |
| `--iquji-density-space-group` | `10px` |
| `--iquji-density-space-section` | `16px` |
| `--iquji-density-table-row-min-height` | `36px` |
| `--iquji-density-navigation-row-height` | `36px` |

### Spacious density (`spacious`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-density-scale` | `1.2` |
| `--iquji-control-height` | `52px` |
| `--iquji-control-height-compact` | `44px` |
| `--iquji-density-space-control-inline` | `16px` |
| `--iquji-density-space-control-block` | `14px` |
| `--iquji-density-space-inline` | `16px` |
| `--iquji-density-space-group` | `24px` |
| `--iquji-density-space-section` | `36px` |
| `--iquji-density-table-row-min-height` | `52px` |
| `--iquji-density-navigation-row-height` | `52px` |

### Reduced motion (`reducedMotion`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-motion-control` | `0.01ms` |
| `--iquji-motion-overlay` | `0.01ms` |
| `--iquji-motion-route` | `0.01ms` |
| `--iquji-motion-notification` | `0.01ms` |
| `--iquji-motion-spin` | `0.01ms` |
| `--iquji-motion-progress` | `0.01ms` |
| `--iquji-motion-pulse` | `0.01ms` |

### Flat appearance (`flat`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-control-outline-radius` | `var(--iquji-radius-control)` |
| `--iquji-control-shadow` | `none` |
| `--iquji-control-pressed-shadow` | `none` |
| `--iquji-field-shadow` | `none` |
| `--iquji-control-sheen` | `none` |
| `--iquji-surface-sheen` | `none` |
| `--iquji-radius-xs` | `0px` |
| `--iquji-radius-sm` | `0px` |
| `--iquji-radius-md` | `0px` |
| `--iquji-radius-lg` | `0px` |
| `--iquji-radius-xl` | `0px` |
| `--iquji-radius-2xl` | `0px` |
| `--iquji-radius-control` | `0px` |
| `--iquji-radius-panel` | `0px` |
| `--iquji-radius-overlay` | `0px` |
| `--iquji-shadow-surface` | `none` |
| `--iquji-shadow-control` | `none` |
| `--iquji-shadow-raised` | `none` |
| `--iquji-shadow-overlay` | `none` |
| `--iquji-shadow-modal` | `none` |
| `--iquji-shadow-edge-start` | `none` |
| `--iquji-shadow-edge-end` | `none` |
| `--iquji-blur-sm` | `none` |
| `--iquji-blur-md` | `none` |
| `--iquji-blur-lg` | `none` |
| `--iquji-blur-xl` | `none` |
| `--iquji-appearance-surface` | `var(--iquji-color-surface)` |
| `--iquji-appearance-surface-raised` | `var(--iquji-color-surface-raised)` |
| `--iquji-appearance-surface-muted` | `var(--iquji-color-surface-muted)` |
| `--iquji-appearance-surface-hover` | `var(--iquji-color-surface-hover)` |
| `--iquji-appearance-border` | `var(--iquji-color-border-strong)` |
| `--iquji-appearance-border-strong` | `var(--iquji-color-border-strong)` |
| `--iquji-border-style` | `solid` |
| `--iquji-surface-backdrop-filter` | `none` |

### Frosted appearance (`frosted`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-surface-sheen` | `none` |
| `--iquji-control-sheen` | `none` |
| `--iquji-control-outline-radius` | `var(--iquji-radius-control)` |
| `--iquji-radius-xs` | `6px` |
| `--iquji-radius-sm` | `8px` |
| `--iquji-radius-md` | `12px` |
| `--iquji-radius-lg` | `18px` |
| `--iquji-radius-xl` | `24px` |
| `--iquji-radius-2xl` | `30px` |
| `--iquji-radius-control` | `var(--iquji-radius-md)` |
| `--iquji-radius-panel` | `var(--iquji-radius-lg)` |
| `--iquji-radius-overlay` | `var(--iquji-radius-xl)` |
| `--iquji-appearance-surface` | `color-mix(in srgb, var(--iquji-color-surface) 95%, transparent)` |
| `--iquji-appearance-surface-raised` | `color-mix(in srgb, var(--iquji-color-surface-raised) 96%, transparent)` |
| `--iquji-appearance-surface-muted` | `var(--iquji-color-surface-muted)` |
| `--iquji-appearance-surface-hover` | `var(--iquji-color-surface-hover)` |
| `--iquji-appearance-border` | `color-mix(in srgb, var(--iquji-color-border) 70%, var(--iquji-color-text) 30%)` |
| `--iquji-appearance-border-strong` | `var(--iquji-color-border-strong)` |
| `--iquji-shadow-surface` | `0 8px 24px color-mix(in srgb, var(--iquji-color-text) 8%, transparent)` |
| `--iquji-shadow-control` | `0 2px 8px color-mix(in srgb, var(--iquji-color-text) 10%, transparent)` |
| `--iquji-shadow-raised` | `0 12px 32px color-mix(in srgb, var(--iquji-color-text) 12%, transparent)` |
| `--iquji-shadow-overlay` | `0 20px 56px color-mix(in srgb, var(--iquji-color-text) 18%, transparent)` |
| `--iquji-shadow-modal` | `0 28px 72px color-mix(in srgb, var(--iquji-color-text) 22%, transparent)` |
| `--iquji-blur-sm` | `blur(10px)` |
| `--iquji-blur-md` | `blur(18px)` |
| `--iquji-blur-lg` | `blur(28px)` |
| `--iquji-blur-xl` | `blur(40px)` |
| `--iquji-border-style` | `solid` |
| `--iquji-surface-backdrop-filter` | `saturate(1.25) var(--iquji-blur-md)` |

### Reduced transparency with frosted surfaces (`reducedTransparency`)

| CSS variable | Declared value |
| --- | --- |
| `--iquji-surface-sheen` | `none` |
| `--iquji-control-sheen` | `none` |
| `--iquji-appearance-surface` | `var(--iquji-color-surface)` |
| `--iquji-appearance-surface-raised` | `var(--iquji-color-surface-raised)` |
| `--iquji-appearance-surface-muted` | `var(--iquji-color-surface-muted)` |
| `--iquji-appearance-surface-hover` | `var(--iquji-color-surface-hover)` |
| `--iquji-surface-backdrop-filter` | `none` |
