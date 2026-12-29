# Community Web

This is an independent public React and TypeScript library for web and desktop interfaces. Keep every example, test and screenshot fictional. Exclude product references, machine paths, private configurations and credentials. Never add private search terms to the tree or expose them to pull request jobs.

## Start with the task

- For package or API changes, read [architecture](docs/architecture.md), inspect [the public snapshot](docs/api.json) and check [migration](docs/migration.md). Keep internal imports acyclic. Use Iquji for components and types, useIquji for hooks and iquji- for CSS.
- For UI work, read [consumer guidance](UI.md), choose a [page pattern](docs/patterns.md) and check the relevant example in preview/src/previews. See [workbench](docs/workbench.md) for pane sizing, focus and host controls.
- For branding, use semantic variables and a local theme scope. Edit theme/src/tokens.ts for framework defaults. Keep the default brand #8c1c21.
- For an application using installed packages, resolve the package's design.json and read the referenced guides next to it. Follow the application's explicit requirements.

## Verify the change

Run relevant tests in the affected package. Use `bun run check:architecture`, `bun run check:api`, `bun run check:tokens` and `bun run check:privacy` for focused checks. Review intentional API changes before regenerating with `bun run update:api`. Run `bun run check` for the integrated build and isolated consumer. Render UI changes and check keyboard access, narrow layouts and both color modes using [the quality guide](docs/quality.md). See [contributing](CONTRIBUTING.md) for public pull requests and maintainer release responsibilities.

## Source organization

Keep each file focused on a coherent responsibility within its domain. There is no line limit. For a changed source file over 600 lines, agents should assess responsibilities, internal structure and maintainability. Over 800 lines, look closely for mixed concerns, excessive coupling and unclear organization. Over 1000 lines, review the structure before merging. A cohesive file with clear responsibilities may stay intact.

Split files only when the result clarifies responsibilities, improves maintenance or enables reuse. Avoid mechanical splits, names based only on sequence or size such as `part2` and `part3`, unnecessary abstractions, indirection and fragmentation. File counts, average lengths and maximum lengths are never quality metrics. CI review reminders never block a build on length alone.
