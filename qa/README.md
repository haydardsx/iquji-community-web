# Browser and visual checks

[简体中文](README.zh-CN.md) · [Build and release checks](../docs/quality.md)

Build Preview with `bun run check` from the repository root. The tests serve the public site from `preview/doc_build` on loopback. The examples use in-memory documents. Each test starts with a fresh browser context.

- `bun run test:browser` tests Chromium, Firefox and WebKit. It checks embedded heights, resizing, active tabs, draft retention, focus, keyboard commands, local themes and long English and Chinese labels. It also checks documentation navigation, search, links between languages and full-screen examples. The clipboard test runs in Chromium.
- `bun run test:a11y` runs axe in Chromium on the component and review regions and on the documentation home page, button, directory tree and open search dialog. Inspect keyboard and assistive technology behavior separately.
- `bun run test:visual` requires Docker. It uses the official Playwright Ubuntu Noble image matching the pinned test library, including its Chromium and fonts. The test container has no external network. The suite fixes time, locale, DPR, data and animation settings. Workbench screenshots cover the example itself. Documentation screenshots include the navigation and the visible page at each viewport size.

## Reviewing a visual change

Inspect the expected, actual and difference images in `.cache/qa-visual/results`. Check title hierarchy, selected items, control spacing, literal text, clipping and which region scrolls. Reproduce keyboard and pointer interactions before accepting a layout change. Record the scene, reason and observed change in the PR. For a reviewed change to the mobile scene, run `node qa/visual.mjs --update mobile` and inspect `qa/snapshots/mobile.png`. Rerun the complete comparison. Normal runs keep the references read-only.

## First V2 references

The first baseline records the document review example after the split view and theme changes. All seven Chromium captures were inspected in the Linux arm64 Playwright 1.66.0 environment. The initial comparison passed. Native window operations and screen reader output remain outside these screenshots.

| Scene | Review | Observations |
| --- | --- | --- |
| review, window | Pass | The primary action, active document and note hierarchy remain distinct in light and compact dark modes. The title bar reserves space for host controls. |
| flat | Pass after change | At 1024px, the second label initially extended beyond the visible strip. Both labels now ellipsize before the close and add controls. Only this reference changed after the initial capture. |
| tablet, mobile | Pass | The review toggle remains reachable in the frosted tablet view. Chinese prose wraps within the narrow reading pane at spacious density. |
| embedded | Pass | The toolbar and status stay visible at 360px height. The document scrolls inside the reading pane. |
| brand | Pass after change | Blue selection and edit action use the local overrides. An earlier draft stretched list buttons to the article height. They now align at the top with compact spacing. |

## Workbench review after the navigation and density changes

Each reference was compared with the rendered example and its difference image before updating the scene individually. The eight Chromium interaction tests passed, including keyboard resizing, dragging, focus recovery and long tab labels. The observations below are a visual review of the rendered pages.

| Scene | Reason for the change | Review |
| --- | --- | --- |
| review | The document tree groups files into folders. The split view now marks the center of each divider with a grip. | The highlighted file matches the active tab. The two grips remain easy to locate without drawing attention away from the article. |
| window | Compact density reduces the rail width and the height of the tab strip. | The dark toolbar is distinct from the title bar. The review note and both tab names still fit. |
| flat | The tabs and toolbar use the new spacing and square corners. | At 1024px, both tab names end in ellipses before the close and add buttons. |
| tablet | The frosted view shows the tree and a single divider. | At 768px, the document remains readable alongside the tree. The review toggle stays visible. |
| mobile | The spacious rail took room from the toolbar title. A container query now adjusts spacing and compact button widths. | The first render cut the title to one character. The full Chinese title and all five controls now fit at 320, 360 and 390px. |
| embedded | The example column grew from 458 to 694px, making room for the tree and reading pane together. | The toolbar and status stay visible at 360px height. The interaction tests also cover narrower embedded panes. |
| brand | The tree uses the strong accent for the selected label. The example now overrides that token alongside the selection background and primary action. | The selected file and Edit button both use the local blue palette. |

## Preset coverage

Run `bun run test:matrix` after building the site. Each example switches through all presets and both color modes at 1440px and 390px. Check the token values, visible controls, overflow and page errors.

## Documentation references

These eleven scenes cover the new navigation, bilingual component guides, page examples and appearance controls. Each Chromium capture was inspected individually before its first comparison. All eleven matched on the next run.

| Scene | Viewport | Review |
| --- | --- | --- |
| docs-home | 1440×900 | The headline has tight letter spacing. The primary action and project table fit side by side, with guide links below. |
| docs-button | 1440×900 | The sidebar highlights Button. The Save action stands out, with source, copy and full-screen controls in a separate row. |
| docs-search | 1024×768 | The Chinese directory tree result is highlighted for “tree”. More matches scroll within the dialog. In all three engines, pressing Arrow Up from the first result brought the last title and summary fully into view. |
| docs-theme | 1440×900 | Only the example uses the dark theme and spacious controls. Brighter labels distinguish the selected segments against subtle shading. The surrounding article stays light. |
| docs-form | 390×844 | The Chinese title fits the field at spacious density. The body wraps and both actions remain visible. Focus returns to the appearance button. |
| docs-dialog | 1024×768 | The rename dialog centers over the dimmed page. The initial focus outline surrounds the title input. Cancel and Save remain distinct. |
| docs-tree | 768×1024 | In dark mode, the selected guide, folder indentation and source toolbar remain clear after navigation collapses into a menu. |
| docs-list | 1024×768 | The long English title leaves room for its status. The filter controls, three rows and pagination fit together. |
| docs-table | 1440×900 | Both data rows align with their headers. The empty-state toggle and selection feedback stay separate from the source controls. |
| docs-settings | 1280×720 | At compact density, the two dark-mode groups fit below the search field. The switches align and show different on and off states. |
| docs-appearance | 1440×900 | All 16 presets and the reset and copy controls fit in the open panel. The checked liquid glass preset matches the blue selection and rounded buttons in the example. |

## Appearance and overlay review

- In `docs-dialog`, reducing the space between the title and the field by 12px changed the dialog height from 240px to 228px. The centered dialog keeps the focused input, close button, Cancel and Save visible.
- In `tablet`, the 309 changed pixels occur on glyph edges. Pane widths, line breaks, tree positions and actions match the previous reference.

Both references were inspected and updated individually. The appearance tests also cover draft retention, cross-tab preferences, CSS export, scoped overlays and contrast in both color modes.

## 1.2.0 visual review

Inspect the expected, rendered and difference images for each of the 18 scenes in pinned Chromium. Each approved scene was updated separately and checked again with read-only snapshots. The eleven documentation images show the updated toolbar with direct light/dark switching and a separate system menu. The narrow header keeps the brand icon and version. In `docs-appearance`, check the four material choices, density, individual resets and CSS export above the 16 swatches. The seven workbench images show the selected file weight, navigation marker and the frosted surface in `tablet`. Pane layout, text wrapping and actions remained usable. See the [design system audit](../docs/visual-review.md).
