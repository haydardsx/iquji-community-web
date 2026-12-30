import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const styleRoots = [
  "theme/src",
  "appearance/src",
  "component/src",
  "editor/src",
  "terminal/src",
  "preview/src",
  "consumer",
];
const sourceRoots = ["component/src", "editor/src", "terminal/src"];

function filesUnder(directory, extensions) {
  const results = [];
  const pending = [join(root, directory)];
  while (pending.length) {
    const current = pending.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) pending.push(path);
      else if (extensions.some((extension) => entry.name.endsWith(extension)))
        results.push(path);
    }
  }
  return results;
}

const stylesheets = styleRoots.flatMap((directory) =>
  filesUnder(directory, [".css"]),
);
const sources = sourceRoots.flatMap((directory) =>
  filesUnder(directory, [".ts", ".tsx"]),
);

const definitions = new Set();
for (const file of [...stylesheets, ...sources]) {
  const content = readFileSync(file, "utf8");
  for (const match of content.matchAll(/(--iquji-[\w-]+)["']?\s*:/g))
    definitions.add(match[1]);
}

const undefinedReferences = [];
for (const file of [...stylesheets, ...sources]) {
  const content = readFileSync(file, "utf8");
  for (const match of content.matchAll(
    /var\(\s*(--iquji-[\w-]+)(?=\s*[,\)])/g,
  )) {
    if (!definitions.has(match[1]))
      undefinedReferences.push({
        file: relative(root, file),
        name: match[1],
      });
  }
}

test("样式引用的社区 Web 令牌均有定义", () => {
  assert.deepEqual(
    undefinedReferences,
    [],
    undefinedReferences.map(({ file, name }) => `${file}: ${name}`).join("\n"),
  );
});

test("样式不再引用已废弃的令牌名称", () => {
  const obsolete = new Set([
    "--color-brand-soft",
    "--font-size-text-body-sm",
    "--iquji-color-border-subtle",
    "--iquji-color-positive",
    "--iquji-color-positive-surface",
    "--iquji-color-surface-subtle",
    "--iquji-color-surface-sunken",
    "--iquji-color-text-danger",
    "--iquji-color-text-primary",
    "--iquji-color-text-secondary",
    "--iquji-easing-standard",
    "--iquji-motion-duration-fast",
    "--iquji-motion-fast",
    "--iquji-shadow-sm",
  ]);
  const stale = [];
  for (const file of [...stylesheets, ...sources]) {
    const content = readFileSync(file, "utf8");
    for (const name of obsolete)
      if (
        new RegExp(
          `${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`,
        ).test(content)
      )
        stale.push({ file: relative(root, file), name });
  }
  assert.deepEqual(
    stale,
    [],
    stale.map(({ file, name }) => `${file}: ${name}`).join("\n"),
  );
});

test("基础令牌无需可选外观包，表格、导航和控件实际消费密度接口", () => {
  const base = readFileSync(join(root, "theme/src/tokens.css"), "utf8");
  assert.doesNotMatch(base, /data-appearance|web-theme-appearance/);
  const consumers = stylesheets
    .filter((path) =>
      sourceRoots.some((dir) => path.startsWith(join(root, dir))),
    )
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const semantic = [...base.matchAll(/--iquji-density-([a-z][\w-]+):/g)];
  for (const [, name] of semantic) {
    if (name === "scale" || /^space-\d/.test(name)) continue;
    assert.ok(consumers.includes("var(--iquji-density-" + name + ")"), name);
  }
  for (const preset of ["flat", "frosted"]) {
    const css = readFileSync(
      join(root, "appearance/src", preset + ".css"),
      "utf8",
    );
    assert.doesNotMatch(css, /--iquji-density-|data-density|data-theme/);
    for (const [token] of css.matchAll(/--iquji-[\w-]+/g)) {
      assert.ok(base.includes(token + ":"), token);
    }
  }
});

test("generated token CSS, JS defaults and bilingual docs match the typed source", () => {
  execFileSync("bun", ["theme/scripts/generate.mjs", "--check"], { cwd: root });
});

test("组件与编辑器样式通过语义令牌取色", () => {
  for (const dir of ["component/src", "editor/src"]) {
    for (const file of filesUnder(dir, [".css"])) {
      const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      assert.doesNotMatch(
        css,
        /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(\s*[.\d]/i,
        relative(root, file),
      );
    }
  }
});
