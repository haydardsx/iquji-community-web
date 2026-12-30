# Community Web 1.2.0 design system audit

[简体中文](visual-review.zh-CN.md) · [Component guidelines](../UI.md) · [Migration](migration.md) · [Visual baselines](../qa/README.md)

The baseline was 1.1.1. The review traced authored and generated tokens through components, editors, the terminal, the workbench and bilingual examples, then checked browser assertions and installed packages. This report records the findings. Use the component guidelines for day-to-day decisions.

## Findings

| Area | Baseline | Change or retained behavior |
| --- | --- | --- |
| Tokens | Generation already covered TypeScript, CSS, JSON and documentation. Some component and editor styles still set raw colors. | Keep the [token source](../theme/src/tokens.ts) and [presets](../theme/src/presets.ts). Use semantic values in notices, states, editor tools and sticky columns. Test for raw colors and undefined variables. |
| Color | Primary fills, emphasis, focus and feedback had distinct roles. Checks missed secondary text and essential edges on translucent layers. | Check text, actions, feedback and terminal pairs in both modes of all 16 presets. Composite glass and frost over black and white with highlights. Require 4.5∶1 for body text and 3∶1 for essential edges and focus. |
| Typography | Font stacks covered Chinese and Latin scripts. Fixed pixel sizes ignored the preferred root font. | Use rem for 13 sizes with unchanged dimensions at a 16px root. Keep the display, heading, body and caption hierarchy. Align display tracking and reuse small body text for help and errors. |
| Spacing | Density and spacing scales existed. The appearance panel used several local dimensions. | Use the 4, 8, 12, 16 and 24 steps with density-aware control spacing. Allow wrapping and preserve touch targets at narrow widths. |
| Shape | Controls, panels and overlays already had corner aliases including square variants. | Retain aliases and border widths. Match tooltip corners to controls and check custom radii on fields and overlays. |
| Elevation | Workbenches, dialogs, popups and notifications had distinct mechanisms. Inline tooltips could be clipped. | Reuse scoped positioning with a tooltip layer. Keep focus management by modal host and open order. Give sticky columns an opaque surface. |
| Motion | Existing defaults used 140, 190 and 240ms for controls, overlays and route changes. Dark customization could override preferences. | Preserve easing and exit handling. Correct the precedence of preference rules and test computed styles with reduced motion. |
| States | Busy buttons could resize. Some disabled, pressed and selected treatments relied on opacity or color alone. | Keep the label footprint and name during loading. Block duplicate activation. Keep a persistent selection mark, transient press feedback and distinct disabled fills, text and semantics. |
| Accessibility | Modal focus management and axe were in place. Help could enter an option name. Untitled drawers lacked a name input. | Separate names, help and errors while preserving caller references. Allow aria-label on drawers. Check forced colors, focus visibility, Escape and focus restoration. |
| Layout | Split panes, container queries and adaptive shells were sound. Enlarged text risked clipping fields and the style panel. | Keep the workbench structure. Test all densities at 320px with a doubled root font. Check for overflow at 390px and 1440px. |
| Surfaces | Two glass presets, standalone frost and exported CSS had different fallbacks. | Increase isolation from the backdrop and constrain dark highlights. Restore solid theme surfaces without shine for unsupported filters or color mixing, forced colors and reduced transparency. |
| Icons | Stroke and decorative icon handling were reusable. Small dimensions recurred. | Use icon-sm and icon-md for 16px and 18px. Retain inline spacing. Name icon actions and hide decorative artwork. |
| Interaction | Nested actions could select a table or tree row. Horizontal tab arrows ignored RTL. | Share event target checks between rows. Navigate tabs in visual order. Support keyboard continuation after saving without taking focus from another control. |
| Themes | All 16 IDs existed with independent mode, density and scope. Preference and custom color combinations needed coverage. | Keep every ID. Separate action fills from emphasis. Verify draft preservation, scoped overlays, persistence, cross-page sync, exported CSS and installed packages. |
| Regression | Browser, snapshot, API and isolated consumer checks existed. Coverage of combined states and computed styles was partial. | Extend [interaction](../qa/interaction.spec.ts), [appearance](../qa/appearance.spec.ts), [preset](../qa/preset-matrix.spec.ts) and [contrast](../theme/src/styles.test.ts) checks. Review image differences by scene. |

The Appearance panel lets you follow the preset or choose Solid, Frosted or Glass independently. Switching presets retains custom settings. Reset keeps the color mode. Use the sun or moon for a direct switch and the arrow to follow the system. Copy CSS includes both modes and the opaque fallback.

## State review

| Components | Contract |
| --- | --- |
| Buttons, icon actions and links | Distinguish focus, hover, press, pending and disabled. Preserve size, name and busy state while waiting. Provide a follow-up action on completion. |
| Input, Select, Checkbox, Radio and Switch | Associate labels, help, required and invalid states. Separate highlighted and selected options. Escape cancels. Space toggles checks and switches. |
| Tabs, Menu and Navigation | Show and announce the current location. Arrows move within a group. Home and End follow document order. Return focus after closing a menu. |
| Dialog, Drawer and Tooltip | Contain focus in a modal and restore it on dismissal. A tooltip can be hovered, triggered by focus and dismissed without taking focus. Supply IqujiOverlayScopeProvider for explicit placement. |
| DataTable, Tree and workbench | Preserve selection, keep nested actions independent and allow keyboard resizing. Distinguish pending, empty and failed results and provide a next step. |
| Editor and Terminal | Keep local editing, undo and shortcut handlers. Preserve terminal background, foreground and cursor roles and necessary standalone fallbacks. |

## Sequence and boundaries

1. Align foundation values, roles and generated outputs. A secondary action combines the surface, text and control border. Dividers use existing borders.
2. Correct visual states, icons, materials, preferences and theme inheritance. Keep variations in the theme layer.
3. Address layout, keyboard access, focus and naming. The host owns confirmation policy, undo, retry, shortcut conflicts, context menus and alternatives to dragging.
4. Follow the [quality guide](quality.md) to build and run browser, accessibility, preset and image checks. The 76 examples at two widths, 16 presets and two modes yield 4,864 combinations. Eleven documentation and seven workbench images provide visual baselines.

Existing imports and callbacks remain available. Review custom root sizes and saved CSS using the migration guide. A shared generator across platforms, a second palette and a universal state enum would duplicate existing responsibilities. The automated checks cover selected visibility and contrast constraints. Custom user styles, native desktop windows and actual screen reader output still need manual keyboard and assistive technology review.
