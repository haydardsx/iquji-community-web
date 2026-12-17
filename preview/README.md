# Community Web docs and interactive examples

[简体中文](README.zh-CN.md) · [Open the English documentation](https://community-web.iquji.com/)

The documentation site uses Rspress. New to Community Web? [Install components and themes](https://community-web.iquji.com/install), then [build your first page](https://community-web.iquji.com/first-page) to try form submission and validation.

## Find an example by task

| Task | Where to start |
| --- | --- |
| Find a control and see its code | Search [all components](https://community-web.iquji.com/components) by English, Chinese or API name. |
| Show a document hierarchy | Use a [directory tree](https://community-web.iquji.com/example-tree) to find files, a [tree list](https://community-web.iquji.com/example-tree-list) to read summaries or a [tree table](https://community-web.iquji.com/example-tree-table) to compare columns. |
| Assemble a page | Compare list, detail and settings layouts in the [page examples](https://community-web.iquji.com/patterns). |
| Adjust control sizes and spacing | Try light and dark modes and three densities in [theme and display density](https://community-web.iquji.com/example-theme-preferences). |
| Edit content or fetch data | Try the [editor](https://community-web.iquji.com/example-editor-presets) and [query](https://community-web.iquji.com/example-query-client) examples. |

Try document review as a [regular page](https://community-web.iquji.com/review-page), a [full workbench](https://community-web.iquji.com/review-full) or a [desktop window](https://community-web.iquji.com/review-window). Open a document, edit the text and switch tabs. To fit a workbench into an existing page, see the [embedded example](https://community-web.iquji.com/example-workbench).

## Preview locally

Set up the tools in the [contributing guide](../CONTRIBUTING.md). For the first run, start at the repository root. `bun run check` builds the packages and docs and uses Chromium to verify an independent application.

```sh
bun install --frozen-lockfile
bunx --no-install playwright install chromium
bun run check
cd preview
bun run dev
```

Open the address printed in the terminal. On subsequent runs, start with `bun run dev` in `preview`. After editing docs or examples, run `bun run build` in that directory to regenerate the site and check both languages.

## Look up a release

Starting with 1.0.0, stable releases have a [bilingual static reference](https://community-web.iquji.com/versions/v1.0.0/index.html). Pages fetches the full history and reads guides, package READMEs and API snapshots from stable tags reachable from the current branch. If the current version has no matching tag, the build uses local sources for that reference. Interactive examples always follow the current site build.
