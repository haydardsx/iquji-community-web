import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "src");
const outdir = path.join(root, "dist");
fs.rmSync(outdir, { recursive: true, force: true });
const declarations = Bun.spawnSync(
  [
    process.execPath,
    path.join(root, "node_modules/typescript/bin/tsc"),
    "-p",
    "tsconfig.build.json",
  ],
  {
    cwd: root,
    stdout: "inherit",
    stderr: "inherit",
  },
);
if (declarations.exitCode !== 0) process.exit(declarations.exitCode);
for (const stylesheet of Object.keys(
  JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).exports,
).filter((name) => name.endsWith(".css"))) {
  const entrypoint = path.join(source, stylesheet);

  const styles = await Bun.build({
    entrypoints: [entrypoint],
    outdir,
    target: "browser",
  });
  if (!styles.success)
    throw new AggregateError(styles.logs, "CSS 产物构建失败");
}
