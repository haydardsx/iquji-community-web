# Installed package example

[简体中文](README.zh-CN.md)

The reading room uses public package exports, local styles and fictional records. It renders the same React tree on the server and in Chromium. Select **Brand** to apply local colors and the flat preset, **Theme** to switch color modes, or **Language** to change the catalog. The text, rich text, records and terminal panels load on demand. The terminal echoes input locally.

Run `bun run test:consumer` from the repository root after building the packages. Install the test browser with `bunx playwright install chromium` if needed. The full `bun run check` command includes package builds and this example.

The runner packs the ten public packages, checks their metadata with publint and installs the archives with npm in temporary directories outside this checkout. npm needs registry access or cached dependencies. The minimal app leaves the optional table peer uninstalled. The full example verifies archive integrity, installed design guides, strict TypeScript, bundle contents, gzip budgets, server rendering and browser interactions. Browser requests are served from the generated bundle in memory.

The motion package declares its compatible CSS types. The test installs peers from the published manifests and checks dependency declarations with strict TypeScript. Bundle sizes include library code and dependencies except React and React DOM. Update ceilings in `scripts/consumer.mjs` only after checking the output modules and explaining any size change.
