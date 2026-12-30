# IQuji Community Web

An open-source **React and TypeScript UI toolkit for web and desktop apps**. Build admin dashboards and developer tools with forms, data tables, resizable workbenches, code and rich text editors, and a terminal.

[Live workbench](https://community-web.iquji.com/review-full) · [Component docs](https://community-web.iquji.com/components) · [Quick start](#quick-start) · [Changelog](CHANGELOG.md) · [MIT](LICENSE) · [简体中文](README.zh-CN.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="qa/snapshots/window.png">
  <img src="qa/snapshots/review.png" alt="React document review workbench with a navigation tree, resizable document pane and tabbed review notes">
</picture>

Try the [document review demo](https://community-web.iquji.com/review-full). Resize the panes, edit a draft and switch tabs. Narrow the window to see how the workbench makes room for the document. You can also try the [desktop window layout](https://community-web.iquji.com/review-window).

## What you can build

- **Admin dashboards.** Combine [page layouts](https://community-web.iquji.com/pattern-dashboard), a [data table](https://community-web.iquji.com/example-data-table) and [edit forms](https://community-web.iquji.com/pattern-edit). Reuse the same controls for filtering, selection and validation across screens.
- **Document workspaces.** Add a [split view](https://community-web.iquji.com/example-split-view) or use the full [workbench](docs/workbench.md). Keyboard users can resize panes and navigate tabs. Inactive tabs stay mounted by default so switching documents preserves local drafts.
- **Developer tools.** Embed a [code or rich text editor](https://community-web.iquji.com/example-editor-presets), [log viewer](https://community-web.iquji.com/example-log-viewer) or [interactive terminal](https://community-web.iquji.com/example-terminal). Install just the packages your application needs.

## Quick start

Start with a React and React DOM 19.2.4 project that supports ESM and CSS imports. Keep Community Web packages on the same version.

```sh
npm install @iquji-community/web-component@1.2.0 @iquji-community/web-theme@1.2.0
```

Load theme tokens before component styles. Mount `SaveAction` in a form and pass your own save handler. The button follows the system color mode inside its local theme.

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/core.css";
import { IqujiButton } from "@iquji-community/web-component";
import { IqujiThemeScope } from "@iquji-community/web-theme";

export function SaveAction({ onSave }: { onSave: () => void }) {
  return (
    <IqujiThemeScope preset="iquji" defaultMode="system" density="standard">
      <IqujiButton onClick={onSave}>Save draft</IqujiButton>
    </IqujiThemeScope>
  );
}
```

Use `styles.css` in place of `core.css` for the full component stylesheet. For a larger screen, choose a [page pattern](docs/patterns.md) and its corresponding imports. The [component guide](component/README.md) explains which styles each entry needs.

## Themes and accessibility

[Explore 16 presets](https://community-web.iquji.com/example-theme-preferences) in light, dark or system mode. Adjust density separately with `compact`, `standard` or `spacious`. Customize the default `#8c1c21` accent, typography and corner radii through [CSS design tokens](theme/README.md).

Use `IqujiThemeProvider` for the app and `IqujiThemeScope` for one region. For dialogs and menus rendered through a portal, point [`IqujiOverlayScopeProvider`](https://community-web.iquji.com/example-overlay-scope) at a container inside that region. See the [component guidelines](UI.md) for accessible names, focus management and reduced motion, and the [1.2.0 design system audit](docs/visual-review.md) for coverage and limitations.

## Packages

| Package | Use it for |
| --- | --- |
| [`@iquji-community/web-component`](component/README.md) | Forms, actions and overlays. Use `/patterns`, `/layouts`, `/workbench`, `/window`, `/log-viewer` and `/data-table` for specialized imports. |
| [`@iquji-community/web-theme`](theme/README.md) | Design tokens, local theme scopes, system preferences and density. |
| [`@iquji-community/web-theme-appearance`](appearance/README.md) | Optional flat and frosted surfaces. |
| [`@iquji-community/web-icons`](icons/README.md) | Decorative icons and icons with accessible labels. |
| [`@iquji-community/web-motion`](motion/README.md) | Motion presets and reduced-motion preferences. |
| [`@iquji-community/web-editor`](editor/README.md) | Shared editor layout, CodeMirror at `/text` and Tiptap at `/rich-text`. |
| [`@iquji-community/web-terminal`](terminal/README.md) | A byte-stream terminal with an optional same-origin WebSocket adapter at `/transport`. |
| [`@iquji-community/web-network`](network/README.md) | HTTP and JSON requests with timeouts, cancellation and `/test-support`. |
| [`@iquji-community/web-query`](query/README.md) | A TanStack Query client and provider with configurable retries. |
| [`@iquji-community/web-i18n`](i18n/README.md) | Catalog-based locale selection, fallback messages and interpolation. |

Each package exports `./design.json` with its version, public entry points and paths to the bundled guides. See the [upgrade guide](docs/migration.md) when moving between versions.

## Platform requirements

- **Web.** Use a browser or desktop webview with a DOM for interactive controls. The [browser checks](qa/README.md) cover Chromium, Firefox and WebKit. The [desktop layout](https://community-web.iquji.com/pattern-desktop) delegates window actions to your host.
- **Peer dependencies.** If your package manager requires manual peer installation, add `@base-ui/react@1.3.0` and `lucide-react@0.468.0` for the quick start. The `/data-table` entry also needs `@tanstack/react-table@8.21.3`.
- **Terminal.** The [React terminal](terminal/README.md) displays and sends bytes. Your application supplies a connection to the process and handles authorization.

## Community and license

[Contributing](CONTRIBUTING.md) · [Issues](https://github.com/haydardsx/iquji-community-web/issues) · [Version tags](https://github.com/haydardsx/iquji-community-web/tags) · [Quality checks](docs/quality.md)

<details>
<summary>Build, test and release from source</summary>

Fork the repository, branch from `main` and open a pull request to `main`. Use your GitHub noreply address. CI runs with read-only permissions and maintainers review changes. See [Contributing](CONTRIBUTING.md) for branch names, titles, optional Git hooks and UI checks.

Use Bun 1.3.14, Node.js 24, npm, Git and Python 3.10 or later. Run the following from the repository root to build packages and documentation, run tests and validate tarballs in a temporary consumer.

```sh
bun install --frozen-lockfile
bunx --no-install playwright install --with-deps chromium
bun run check
```

The full release check also requires Firefox, WebKit and Docker. See [browser and visual checks](qa/README.md) for interaction tests, accessibility scans and screenshot baselines.

### Releases

PRs and merge queue entries run `bun run check:quick` on the affected packages and their local dependencies. Source checks include the dependency architecture. The API snapshot requires every public package and runs once they are all available. Documentation and workflow changes run the policy tests. Every protected `main` push runs `bun run check:release`. Pages and npm verify the exact commit, run attempt and artifact digest before reusing those outputs. For expired artifacts, manually run Pages on `main` or the npm workflow on the original tag with `rebuild` selected. Both require a successful main check for that commit and repeat all release checks before publishing.

Maintainers prepare `release/X.Y.Z`, update the [changelog](CHANGELOG.md) and run `bun run check:release` with all test browsers installed. After the release PR merges into protected `main` and CI succeeds, the owner uses the [release tag workflow](.github/workflows/tag-main.yml) with `vX.Y.Z` and the full merge SHA to verify the version, create or verify the tag and dispatch npm publication. The preview site deploys separately.
</details>

IQuji Community Web is licensed under [MIT](LICENSE). For Android and iOS applications built with Kotlin, see [IQuji Community Mobile](https://github.com/haydardsx/iquji-community-mobile).
