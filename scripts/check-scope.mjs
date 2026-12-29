import { readFileSync } from "node:fs";
import { join } from "node:path";
import { packageName, packages, root } from "./package.mjs";

const directories = [...packages, "preview"];

// PR 只构建被改模块所用的本地包，主线始终检查全部包和独立消费者。
export function quickScope(paths) {
  const selected = new Set();
  if (!paths.length) return directories;
  for (const path of paths) {
    if (path.endsWith(".md") || path.startsWith(".github/")) continue;
    const [name] = path.split("/");
    if (!directories.includes(name)) return directories;
    selected.add(name);
  }
  function includeDependency(directory) {
    const manifest = JSON.parse(readFileSync(join(root, directory, "package.json")));
    for (const dependency of packages) {
      if (selected.has(dependency) || !manifest.overrides?.[packageName(dependency)]) continue;
      selected.add(dependency);
      includeDependency(dependency);
    }
  }
  for (const directory of selected) includeDependency(directory);
  return directories.filter((directory) => selected.has(directory));
}
