import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const [option, scene, ...extra] = process.argv.slice(2);
const update = option === "--update";
if (option && (!update || !/^[a-z][a-z-]*$/.test(scene ?? "") || extra.length))
  throw new Error("Use node qa/visual.mjs [--update <scene>]");

const { devDependencies } = JSON.parse(readFileSync("package.json", "utf8"));
const version = devDependencies["@playwright/test"];
if (!/^\d+\.\d+\.\d+$/.test(version))
  throw new Error(
    "Pin the Playwright package before running the visual suite.",
  );

mkdirSync(".cache/qa-visual", { recursive: true });
mkdirSync("qa/snapshots", { recursive: true });
const mount = (path, writable = false) => [
  "--mount",
  `type=bind,source=${resolve(path)},target=/workspace/${path}${writable ? "" : ",readonly"}`,
];
const result = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--init",
    "--network=none",
    "--shm-size=1g",
    "--workdir=/workspace",
    "--env=HOME=/tmp",
    ...(process.getuid
      ? [`--user=${process.getuid()}:${process.getgid()}`]
      : []),
    ...mount("package.json"),
    ...mount("playwright.config.ts"),
    ...mount("qa"),
    ...(update ? mount("qa/snapshots", true) : []),
    ...mount("node_modules"),
    ...mount("preview/doc_build"),
    ...mount(".cache/qa-visual", true),
    `mcr.microsoft.com/playwright:v${version}-noble`,
    "node",
    "node_modules/@playwright/test/cli.js",
    "test",
    "--project=chromium",
    "--output=.cache/qa-visual/results",
    "--grep",
    update ? `@visual ${scene}$` : "@visual",
    ...(update ? ["--update-snapshots=changed"] : []),
  ],
  { stdio: "inherit" },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
