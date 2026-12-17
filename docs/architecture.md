# Project structure

Community Web releases ten ESM packages under one version number. Each package maintains its own dependencies and lockfile. When changing a component, identify which module owns the behavior and which entry point applications should use.

## Where to make a change

Consider arrow keys in document tabs. Both regular tabs and document tabs need to skip disabled items. They share the logic for finding the next item in `component/src/internal/selection`. Document tabs handle focus after a close. The application decides whether to save the draft.

| Layer | Responsibility | Examples |
| --- | --- | --- |
| L0 Foundations | Define the visual language | Themes, design tokens, icons, appearance and optional motion |
| L1 Primitives | Share interaction logic and expose only necessary extension points | Focus return, overlay management, selection, pane sizing |
| L2 Components | Provide a usable control | Fields, dialogs, navigation rails, document tabs |
| L3 Patterns | Combine controls for a recurring task | Settings rows, form dialogs, page headers, data tables |
| L4 Layouts | Arrange regions and adapt to available space | App shell, settings layout, split view, workbench |

A module can import a lower layer or a peer that has no dependency back to it. Within a package, import the implementation directly to avoid cycles through public entry points. Across packages, use only paths declared in `package.json` under `exports`. Entry points explicitly re-export the same compiled modules so components imported from different paths can share React contexts.

## Choose an entry point

- General components depend on theme and icons. Appearance declares theme as a peer dependency. Optional features have separate CSS entry points.
- Editors reuse components, theme and icons. `@iquji-community/web-editor/text` loads CodeMirror and `@iquji-community/web-editor/rich-text` loads Tiptap. The root entry provides shared layout.
- Terminal loads xterm on demand after mounting. Network requests, query caching and internationalization each have a separate package.
- The workbench arranges page regions. Window decorations in `@iquji-community/web-component/window` provide slots and drag markers. Applications call the host window APIs.

## Change a public API

1. Prefix components and types with `Iquji`, hooks with `useIquji` and constants with `IQUJI_`. Start functions with a verb, as in `createIqujiHttpTransport`.
2. Pair a controlled value with its change callback. Document the uncontrolled default and use `Omit` for conflicting native attributes.
3. Provide English and Chinese examples. Check accessible names, keyboard actions, dismissal and disabled behavior. For a fix, add a test that reproduces the bug.
4. Run `bun run check:architecture` and `bun run check:api` at the repository root to check runtime dependencies, type dependencies and public declarations.

Review the TypeScript snapshot in `docs/api.json` alongside `docs/assets.json` and both migration tables. The inventory maps every 0.4.2 entry and symbol to its current location. Record renames in `scripts/migrations.json` and keep the historical snapshot intact.

## Read the installed guide offline

Run this code in a Node.js ES module in an application that has the component package installed. `index.version` identifies the installed release and `guide` contains its consumer guide. Resolve other guide paths relative to the same `design.json` URL.

```js
import { readFile } from "node:fs/promises";

const url = import.meta.resolve("@iquji-community/web-component/design.json");
const index = JSON.parse(await readFile(new URL(url), "utf8"));
const guide = await readFile(new URL(index.guidelines, url), "utf8");
```
