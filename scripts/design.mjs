import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { packages, root } from "./package.mjs";

const id = process.argv[2];
if (!packages.includes(id)) throw new Error("Choose a public package");
const dir = join(root, id);
const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
const out = join(dir, "dist");
const design = join(out, "design");
mkdirSync(design, { recursive: true });
copyFileSync(join(root, "UI.md"), join(design, "consumer.md"));
for (const guide of [
  "migration",
  ...(id === "component" ? ["patterns", "workbench"] : []),
]) {
  copyFileSync(join(root, "docs", guide + ".md"), join(design, guide + ".md"));
}
copyFileSync(join(dir, "README.md"), join(design, "package.md"));
const api = JSON.parse(readFileSync(join(root, "docs/api.json"), "utf8"))[id];
const metadata = {
  schemaVersion: 1,
  package: pkg.name,
  version: pkg.version,
  designSystemVersion: pkg.version,
  documentation: pkg.homepage,
  versionedGuide: new URL(`/versions/v${pkg.version}/index.html#${id}`, pkg.homepage).href,
  guidelines: "./design/consumer.md",
  migration: "./design/migration.md",
  guide: "./design/package.md",
  exports: Object.keys(pkg.exports),
  api,
  dependencies: Object.fromEntries(
    Object.entries({ ...pkg.dependencies, ...pkg.peerDependencies }).filter(
      ([name]) => name.startsWith("@iquji-community/"),
    ),
  ),
  components: api
    .filter((item) => item.kind === "value" && /^Iquji[A-Z]/.test(item.name))
    .map(({ name, entry, category }) => ({
      name,
      entry,
      category,
      guide:
        entry === "./workbench"
          ? "./design/workbench.md"
          : entry === "./patterns"
            ? "./design/patterns.md"
            : "./design/package.md",
    })),
  patterns:
    id === "component" ? ["./design/patterns.md", "./design/workbench.md"] : [],
  ...(id === "theme" && { tokens: "./tokens.json" }),
  deprecated: [],
};
writeFileSync(
  join(out, "design.json"),
  JSON.stringify(metadata, null, 2) + "\n",
);
