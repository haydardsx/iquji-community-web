import { assets, migrationTable } from "./assets.mjs";
import ts from "typescript";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";
import { packages, root } from "./package.mjs";
const base = root;
const read = (file) => readFileSync(file, "utf8");
const entries = packages.flatMap((id) => {
  const pkg = JSON.parse(read(join(base, id, "package.json")));
  return Object.entries(pkg.exports).flatMap(([entry, target]) => {
    if (!target.types) return [];
    const file = join(
      base,
      id,
      target.types.replace("/dist/", "/src/").replace(/\.d\.ts$/, ".ts"),
    );
    return [{ id, entry, file: existsSync(file) ? file : file + "x" }];
  });
});
const program = ts.createProgram(
  entries.map((e) => e.file),
  {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    strict: true,
    types: [],
    noEmit: true,
  },
);
const checker = program.getTypeChecker();
const snapshot = Object.fromEntries(packages.map((id) => [id, []]));
const printer = ts.createPrinter({ removeComments: true });
function signature(node) {
  if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node))
    return printer
      .printNode(ts.EmitHint.Unspecified, node, node.getSourceFile())
      .replace(/\s+/g, " ");
  if (ts.isFunctionDeclaration(node) && node.type)
    return node
      .getText()
      .slice(0, node.body ? node.body.getStart() - node.getStart() : undefined)
      .replace(/\s+/g, " ")
      .trim();
  const type = checker.getTypeAtLocation(node);
  const str = checker.typeToString(
    type,
    node,
    ts.TypeFormatFlags.NoTruncation |
      ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope,
  );
  return str
    .replace(/import\("[^"]*node_modules\//g, 'import("')
    .replace(/import\("[^"]*\/src\//g, 'import("./');
}
for (const { id, entry, file } of entries) {
  const source = program.getSourceFile(file);
  if (!source) throw new Error("Missing source for " + id + entry);
  const exports = checker.getExportsOfModule(
    checker.getSymbolAtLocation(source),
  );
  for (const symbol of exports.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const target =
      symbol.flags & ts.SymbolFlags.Alias
        ? checker.getAliasedSymbol(symbol)
        : symbol;
    const node = target.valueDeclaration ?? target.declarations?.[0];
    if (!node) throw new Error("Unresolved export " + id + "/" + symbol.name);
    const kind = target.flags & ts.SymbolFlags.Value ? "value" : "type";
    const name = symbol.name;
    if (
      !(
        kind === "type"
          ? /^Iquji[A-Z]/
          : /^(?:[a-z][a-zA-Z]*)?Iquji[A-Z]|^IQUJI_[A-Z0-9_]+$/
      ).test(name)
    )
      throw new Error("Invalid API name " + name);
    const origin = node.getSourceFile();
    const path = relative(base, origin.fileName);
    const sourcePath = path.includes("node_modules/")
      ? "external/" + basename(path)
      : path;
    const category =
      entry === "."
        ? id === "component"
          ? sourcePath.split("/")[2].split(".")[0]
          : id
        : entry.slice(2);
    const dependencies = origin.statements
      .filter((n) => ts.isImportDeclaration(n))
      .map((n) => n.moduleSpecifier.text)
      .sort();
    snapshot[id].push({
      entry,
      name,
      kind,
      category,
      sourcePath,
      signature: signature(node),
      dependencies,
    });
  }
}
const json = (value) => JSON.stringify(value, null, 2) + "\n";
const update = process.argv.includes("--write");
function sync(file, value) {
  const path = join(root, "docs", file);
  if (update) writeFileSync(path, value);
  else if (read(path) !== value)
    throw new Error(
      "Review API changes and regenerate " + file + " with bun run update:api",
    );
}
sync("api.json", json(snapshot));
const rows = assets(
  JSON.parse(read(join(root, "docs/api-0.4.2.json"))),
  snapshot,
);
sync("assets.json", json(rows));
for (const [file, header] of [
  ["migration.md", "## Changed exports\n\n| 0.4.2 | 1.0.0 | Change |"],
  ["migration.zh-CN.md", "## 导出变更清单\n\n| 0.4.2 | 1.0.0 | 处理 |"],
]) {
  const intro = read(join(root, "docs", file))
    .split(header)[0]
    .trimEnd();
  sync(
    file,
    intro +
      "\n\n" +
      header +
      "\n| --- | --- | --- |\n" +
      migrationTable(rows) +
      "\n",
  );
}
console.log("API entries", Object.values(snapshot).flat().length);
