# Iquji Community Web

[简体中文](README.zh-CN.md)

Iquji Community Web is a React and TypeScript UI toolkit for building admin dashboards and developer tools. Its npm packages include data tables, forms, rich text and code editors, and an interactive terminal.

```sh
npm install @iquji-community/web-component @iquji-community/web-theme
```

Explore the [component documentation and interactive examples](https://community-web.iquji.com/).

| Package | Purpose |
| --- | --- |
| [`@iquji-community/web-component`](component/README.md) | React components for forms, tables, dialogs, navigation and logs. |
| [`@iquji-community/web-terminal`](terminal/README.md) | Interactive React terminal with an injectable byte-stream connection. |
| [`@iquji-community/web-editor`](editor/README.md) | Rich text and code editors for React. The text editor supports Markdown, JSON, YAML, TOML, Shell and plain text. |
| [`@iquji-community/web-theme`](theme/README.md) | CSS tokens, a React theme provider and light, dark and system modes. |
| [`@iquji-community/web-theme-appearance`](appearance/README.md) | Optional flat and frosted styles that work with all three densities. |
| [`@iquji-community/web-icons`](icons/README.md) | React icons with explicit decorative and accessible label options. |
| [`@iquji-community/web-motion`](motion/README.md) | Animation presets and a React provider that respects reduced motion preferences. |
| [`@iquji-community/web-i18n`](i18n/README.md) | English and Chinese locale selection, message dictionaries and string interpolation. |
| [`@iquji-community/web-network`](network/README.md) | HTTP requests, typed JSON responses with timeouts and cancellation, and a same-origin WebSocket terminal transport. |
| [`@iquji-community/web-query`](query/README.md) | A TanStack Query client and React provider with configurable retry behavior. |

From the repository root, use Bun 1.3.14, Node.js 24 and npm to build the packages, run tests and verify the archives.

```sh
bun run check
```

## Submitting a change

Start product changes on a branch such as `feat/interactive-terminal` from the target `release/X.Y.Z`. Open the PR against that release branch, then open a release PR to `main`. Documentation, tests, CI and preview-site maintenance can go directly to `main` through a PR when the change leaves product code, dependencies and versions intact. Write commit and PR titles as `type(scope): description`, for example `fix(component): keep terminal focus after resizing`.

Enable the repository's Git hooks once per clone. Each commit runs the package and preview checks against the staged files and validates the branch and commit title. To run the staged checks yourself, omit `--install`. Both pull requests require this repository's CI.

```sh
python3 scripts/check_staged.py --install
```

## Releases

Add the release notes to [CHANGELOG.md](CHANGELOG.md). After the matching release PR merges and CI succeeds, the repository owner runs **Create Community Web release tag** on protected `main` with the `vX.Y.Z` tag and full merge SHA. The workflow verifies the package versions, creates or verifies the tag, and dispatches npm publication. The preview site deploys independently on `main`. [Create a release tag](.github/workflows/tag-main.yml)

Run `node scripts/tag-main.mjs vX.Y.Z <commit-sha>` with an authenticated GitHub CLI to run the read-only preflight.

Released under the [MIT License](LICENSE).
