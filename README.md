# Iquji Community Web

[简体中文](README.zh-CN.md) · [Documentation and live examples](https://community-web.iquji.com/) · [Upgrade guide](docs/migration.md)

Community Web is an open-source React and TypeScript toolkit for web and desktop interfaces. Start with a form or a list, combine page patterns, or build a resizable document workbench. A desktop host can supply its own window controls.

## Quick start

Use the same version across Community Web packages. The 1.1.1 examples target React and React DOM 19.2.4 with an ESM build that supports CSS imports.

```sh
npm install @iquji-community/web-component@1.1.1 @iquji-community/web-theme@1.1.1
```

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

For the full component stylesheet, replace `core.css` with `styles.css`. Start with the [consumer guidelines](UI.md) for the default `#8c1c21` brand, theme overrides and accessible states. See [page patterns](docs/patterns.md) or the [workbench guide](docs/workbench.md) when choosing a layout. Each package exposes `./design.json` with its version, public exports and paths to the bundled guides.

## Packages

| Package | Use it for |
| --- | --- |
| [`@iquji-community/web-component`](component/README.md) | Forms, actions and overlays. Use `/patterns`, `/layouts`, `/workbench`, `/window`, `/log-viewer` and `/data-table` for specialized imports. DataTable requires `@tanstack/react-table@8.21.3`. |
| [`@iquji-community/web-theme`](theme/README.md) | Design tokens, local theme scopes, system preferences and density. |
| [`@iquji-community/web-theme-appearance`](appearance/README.md) | Optional flat and frosted surfaces. |
| [`@iquji-community/web-icons`](icons/README.md) | Decorative icons and icons with accessible labels. |
| [`@iquji-community/web-motion`](motion/README.md) | Motion presets and reduced-motion preferences. |
| [`@iquji-community/web-editor`](editor/README.md) | Shared editor layout, CodeMirror at `/text` and Tiptap at `/rich-text`. |
| [`@iquji-community/web-terminal`](terminal/README.md) | A byte-stream terminal with an optional same-origin WebSocket adapter at `/transport`. |
| [`@iquji-community/web-network`](network/README.md) | HTTP and JSON requests with timeouts, cancellation and `/test-support`. |
| [`@iquji-community/web-query`](query/README.md) | A TanStack Query client and provider with configurable retries. |
| [`@iquji-community/web-i18n`](i18n/README.md) | Catalog-based locale selection, fallback messages and interpolation. |

## Contribute

Fork the repository, branch from `main` and open a pull request to `main`. Use your GitHub noreply address. CI runs with read-only permissions and maintainers review changes. See [Contributing](CONTRIBUTING.md) for branch names, titles, optional Git hooks and UI checks.

Use Bun 1.3.14, Node.js 24, npm, Git and Python 3.10 or later. Run the following from the repository root to build packages and documentation, run tests and validate tarballs in a temporary consumer.

```sh
bun install --frozen-lockfile
bunx --no-install playwright install --with-deps chromium
bun run check
```

The full release check also requires Firefox, WebKit and Docker. See [browser and visual checks](qa/README.md) for interaction tests, accessibility scans and screenshot baselines.

## Releases

PRs and merge queue entries run `bun run check:quick` on the affected packages and their local dependencies. Source checks include the dependency architecture. The API snapshot requires every public package and runs once they are all available. Documentation and workflow changes run the policy tests. Every protected `main` push runs `bun run check:release`. Pages and npm verify the exact commit, run attempt and artifact digest before reusing those outputs. For expired artifacts, manually run Pages on `main` or the npm workflow on the original tag with `rebuild` selected. Both require a successful main check for that commit and repeat all release checks before publishing.

Maintainers prepare `release/X.Y.Z`, update the [changelog](CHANGELOG.md) and run `bun run check:release` with all test browsers installed. After the release PR merges into protected `main` and CI succeeds, the owner uses the [release tag workflow](.github/workflows/tag-main.yml) with `vX.Y.Z` and the full merge SHA to verify the version, create or verify the tag and dispatch npm publication. The preview site deploys separately.

Released under the [MIT License](LICENSE).
