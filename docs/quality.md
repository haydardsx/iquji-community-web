# Testing and contributing

Start a fix with a test that reproduces the problem. For example, after collapsing the secondary pane, check whether focus returns to the button that opens it. Repeat the same steps after the change.

## First run

Use Node.js 24, npm, Bun 1.3.14, Git and Python 3.10 or later. Run these commands from the repository root. On Linux, add `--with-deps` after `playwright install` if you need the browser system dependencies.

```sh
bun install --frozen-lockfile
bunx --no-install playwright install chromium firefox webkit
bun run check
```

`bun run check` installs dependencies from each lockfile, tests the tooling, runs type checks and unit tests, and builds packages and bilingual docs. It checks dependencies, public APIs and privacy in the source tree and built site. Finally, it verifies the packages in an independent application. This step needs Chromium.

## Where files belong

Keep assets and test fixtures with the module that reads them. Put guides in `docs/`, live examples in `preview/src/previews/`, browser tests and screenshot baselines in `qa/`, and build tools in `scripts/`. Both `bun run preflight` and CI reject files under a repository-level `resources/` directory.

## Choose checks for your change

| Change | Run at the repository root | What to check |
| --- | --- | --- |
| Staged files | `bun run preflight` | Branch, public content and whitespace in an isolated snapshot |
| Module move or split | `bun run check:architecture` | Cycles, layer violations and private imports |
| Exports or types | `bun run check:api` | Public declarations, snapshots and migration tables agree |
| Themes and CSS variables | `bun run check:tokens` | CSS variables are defined and generated styles and docs match their source |
| Source and examples | `bun run check:privacy` | Private information in the current working tree |
| Package build | `bun run test:consumer` | Install ten packages in isolation and check types, bundling, SSR and hydration |
| Layout and interaction | `bun run test:browser` | Exercise pages in Chromium, Firefox and WebKit |
| Theme presets | `bun run test:matrix` | Check each example in all 16 presets, both color modes and two viewport widths |
| Accessibility | `bun run test:a11y` | Scan examples with axe in Chromium |
| Visual changes | `bun run test:visual` | Compare screenshots in a pinned Linux Chromium environment using Docker |

The independent application installs built npm tarballs. It also checks editor engine isolation and verifies that basic controls work without the optional table dependency. Browser and screenshot tests read `preview/doc_build`. Rebuild affected packages and docs after editing to avoid testing stale pages.

## Review the interface manually

1. **Complete a task.** Submit and reset a form by keyboard. Try input composition, validation errors and retry. Check that disabled items are skipped, focus returns to a usable control after dismissal and previous results remain readable during refresh.
2. **Change the display conditions.** Open local overlays on light and dark surfaces. Check text and border contrast. Try long labels, narrow the window and embed the workbench in a 360px high area. Make sure actions stay reachable and only the intended regions scroll.
3. **Inspect visual changes.** Compare expected, actual and diff images in `.cache/qa-visual/results`. Check reading order, action priority and focus. Record each accepted change and its reason. Update only the scene you reviewed. For example, after accepting the mobile layout, run `node qa/visual.mjs --update mobile` and repeat the full visual comparison.

## Submit a change

Open a pull request from your fork to `main`. Include reproduction steps, the change, test results and remaining limitations. For UI changes, check screenshot contents and metadata before attaching images. External contributions run in read-only CI. Maintainers review and merge changes. Keep external privacy rules in trusted environments.

## Prepare a release

With all three browsers and Docker available, run `bun run check:release`. It validates the release without publishing. Review the changelog, migration guide, licenses, dependency changes and package contents. Maintainers verify the protected branch and version tag, publish through npm OIDC and check artifact integrity in the registry.

## Source organization

Keep each file focused on a coherent responsibility within its domain. There is no line limit. For a changed source file over 600 lines, agents should assess responsibilities, internal structure and maintainability. Over 800 lines, look closely for mixed concerns, excessive coupling and unclear organization. Over 1000 lines, review the structure before merging. A cohesive file with clear responsibilities may stay intact.

Split files only when the result clarifies responsibilities, improves maintenance or enables reuse. Avoid mechanical splits, names based only on sequence or size such as `part2` and `part3`, unnecessary abstractions, indirection and fragmentation. File counts, average lengths and maximum lengths are never quality metrics. CI review reminders never block a build on length alone.
