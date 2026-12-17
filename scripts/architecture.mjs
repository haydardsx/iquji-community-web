import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { packages, root, packageName } from "./package.mjs";

const metadata = new Map(
  packages.map((id) => [
    packageName(id),
    JSON.parse(readFileSync(join(root, id, "package.json"))),
  ]),
);
const graph = JSON.parse(
  execFileSync(
    join(root, "node_modules/.bin/depcruise"),
    [
      "-c",
      ".dependency-cruiser.cjs",
      "-T",
      "json",
      ...packages.map((id) => id + "/src"),
    ],
    { cwd: root, maxBuffer: 16 * 1024 * 1024 },
  ),
);
const errors = graph.summary.violations.map((v) => JSON.stringify(v));
const paths = new Map(packages.map((id) => [id, new Set()]));
const level = (file) => {
  const local = file.split("/src/")[1];
  if (/^(internal\/|utils\.)/.test(local)) return 1;
  if (/^(layouts\/|workbench\/(shell|split-view|workbench)\.)/.test(local))
    return 4;
  if (/^(patterns\/|data-table\.)/.test(local)) return 3;
  return 2;
};
let types = 0,
  runtime = 0;
for (const { source, dependencies } of graph.modules) {
  const [id] = source.split("/");
  if (!paths.has(id)) continue;
  for (const {
    module: spec,
    resolved,
    dependencyTypes,
    couldNotResolve,
  } of dependencies) {
    const fail = (reason) =>
      errors.push(source + " -> " + spec + " (" + reason + ")");
    const typeOnly = dependencyTypes.includes("type-only");
    if (typeOnly) types++;
    else runtime++;
    if (spec.startsWith("@iquji-community/")) {
      const [scope, name, ...path] = spec.split("/");
      const key = scope + "/" + name;
      const manifest = metadata.get(key);
      const parent = metadata.get(packageName(id));
      if (
        !manifest ||
        !Object.hasOwn(
          manifest.exports,
          path.length ? "./" + path.join("/") : ".",
        )
      )
        fail("private import");
      if (!parent.dependencies?.[key] && !parent.peerDependencies?.[key])
        fail("undeclared dependency");
      if (
        id === "component" &&
        !["icons", "theme"].map(packageName).includes(key)
      )
        fail("foundation boundary");
      paths.get(id).add(packages.find((n) => packageName(n) === key));
    }
    if (!spec.startsWith(".")) continue;
    if (couldNotResolve || !resolved.startsWith(id + "/src/"))
      fail("unresolved or outside package");
    if (
      /\/src\/index\.tsx?$/.test(resolved) ||
      (id === "component" &&
        /^component\/src\/(layouts|patterns|window|workbench)\.ts$/.test(
          resolved,
        ))
    )
      fail("reverse public entry import");
    if (id !== "component") continue;
    if (
      /^component\/src\/(index|workbench|patterns|layouts|window)\.ts$/.test(
        source,
      )
    ) {
      if (
        source.endsWith("index.ts") &&
        (level(resolved) > 2 ||
          /\/src\/(window|workbench|log-viewer)/.test(resolved))
      )
        fail("non-core root export");
      continue;
    }
    if (level(source) < level(resolved)) fail("upward import");
    if (!source.includes("/window/") && resolved.includes("/window/"))
      fail("window boundary");
    if (!source.includes("/workbench/") && resolved.includes("/workbench/"))
      fail("workbench boundary");
  }
}
function visit(id, chain = []) {
  if (chain.includes(id))
    return errors.push("Package cycle " + chain.concat(id).join(" -> "));
  for (const dep of paths.get(id) ?? []) visit(dep, chain.concat(id));
}
packages.forEach((id) => visit(id));
if (errors.length) throw new Error(errors.join("\n"));
console.log(
  "Validated",
  graph.modules.length,
  "nodes,",
  runtime,
  "runtime and",
  types,
  "type dependencies",
);
