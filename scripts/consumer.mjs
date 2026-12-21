import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { chromium, expect } from "@playwright/test";
import { build } from "esbuild";
import { readPackageFiles } from "./package-content.mjs";
import { packageName, packPackages, root } from "./package.mjs";

const readJSON = (file) => JSON.parse(readFileSync(file, "utf8"));
const template = join(root, "consumer");
const bin = (file) => join(root, "node_modules", file);
const core = ["icons", "theme", "component"].map(packageName);

function install(cwd, artifacts, minimal = false) {
  mkdirSync(cwd);
  const dependencies = {};
  for (const { filename } of artifacts) {
    const files = readPackageFiles(readFileSync(filename));
    const pkg = JSON.parse(files.get("package.json").content);
    if (minimal && !core.includes(pkg.name)) continue;
    assert.equal(pkg.license, "MIT");
    assert.match(files.get("LICENSE").content.toString("utf8"), /^MIT License/);
    if (!minimal) {
      const bytes = Array.from(files.values()).reduce(
        (sum, file) => sum + file.content.length,
        0,
      );
      console.log(pkg.name, bytes, "unpacked bytes");
    }
    for (const [name, version] of Object.entries(pkg.peerDependencies ?? {})) {
      if (name.startsWith("@iquji-community/")) continue;
      if (minimal && pkg.peerDependenciesMeta?.[name]?.optional) continue;
      if (dependencies[name]) assert.equal(dependencies[name], version, name);
      dependencies[name] = version;
    }
    dependencies[pkg.name] = "file:" + relative(cwd, filename);
  }
  dependencies["react-dom"] ??= dependencies.react;
  const devDependencies = {
    "@types/react": "19.2.13",
    "@types/react-dom": "19.2.3",
  };
  const manifest = {
    private: true,
    type: "module",
    dependencies,
    devDependencies,
  };
  writeFileSync(join(cwd, "package.json"), JSON.stringify(manifest));
  execFileSync(
    "npm",
    [
      "install",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      "--prefer-offline",
      "--include=dev",
      "--package-lock=true",
    ],
    { cwd, stdio: "inherit" },
  );
  execFileSync("npm", ["ls", "--all"], {
    cwd,
    stdio: ["ignore", "ignore", "inherit"],
  });
  const lock = readJSON(join(cwd, "package-lock.json")).packages;
  const licenses = new Set();
  for (const [path, dep] of Object.entries(lock)) {
    if (!path || dep.dev) continue;
    assert.ok(
      dep.license && dep.license !== "UNLICENSED",
      "Missing public license for " + path,
    );
    licenses.add(dep.license);
  }
  console.log("Runtime license declarations", [...licenses].sort().join(", "));
  for (const { name, version, integrity } of artifacts) {
    if (minimal && !core.includes(name)) continue;
    const pkg = lock["node_modules/" + name];
    assert.equal(pkg.version, version);
    assert.equal(pkg.integrity, integrity, name);
    assert.equal(pkg.link, undefined);
  }
}

function typecheck(cwd, ...files) {
  execFileSync(
    process.execPath,
    [
      bin("typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--jsx",
      "react-jsx",
      "--target",
      "es2022",
      "--module",
      "esnext",
      "--moduleResolution",
      "bundler",
      ...files,
    ],
    { cwd, stdio: "inherit" },
  );
}

const runtime = {
  bundle: true,
  format: "esm",
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  target: "es2022",
  metafile: true,
};
const heavy = {
  table: /@tanstack\/(?:react-table|table-core)\//,
  text: /@(?:codemirror|lezer)\//,
  rich: /@tiptap\/|prosemirror-/,
  terminal: /@xterm\//,
};

// Sum bytes retained after tree shaking, including dynamic imports.
function retained(outputs) {
  return Object.values(outputs)
    .flatMap(({ inputs }) =>
      Object.keys(inputs).filter((file) => inputs[file].bytesInOutput > 0),
    )
    .join("\n");
}

async function probe(cwd, entry, symbol, limit, engine, forbidden) {
  const specifier = packageName(entry);
  const { outputFiles, metafile } = await build({
    ...runtime,
    absWorkingDir: cwd,
    external: ["react", "react-dom"],
    stdin: {
      contents: "export { " + symbol + ' } from "' + specifier + '";',
      resolveDir: cwd,
    },
    write: false,
  });
  const inputs = retained(metafile.outputs);
  const size = gzipSync(outputFiles[0].contents).length;
  console.log(symbol, size, "gzip bytes");
  assert.ok(
    size > 0 && size <= limit,
    symbol + " exceeds " + limit + " gzip bytes",
  );
  for (const [name, pattern] of Object.entries(heavy)) {
    assert.equal(pattern.test(inputs), engine === name, symbol + " → " + name);
  }
  if (forbidden) assert.doesNotMatch(inputs, forbidden, symbol);
}

async function probes(minimal, cwd) {
  await probe(
    minimal,
    "component",
    "IqujiButton",
    1500,
    undefined,
    /\/(calendar|date-picker|workbench|log-viewer|settings|patterns|layouts|data-table)[./-]/,
  );
  await probe(minimal, "component", "IqujiTree", 16000);
  await probe(minimal, "component", "IqujiTreeList", 16000);
  await probe(cwd, "component/data-table", "IqujiTreeTable", 32000, "table");
  await probe(minimal, "component/workbench", "IqujiWorkbench", 55000);
  await probe(minimal, "component/layouts", "IqujiAppShell", 2500);
  await probe(minimal, "component/window", "IqujiWindowTitleBar", 41000);
  await probe(cwd, "component/data-table", "IqujiDataTable", 19000, "table");
  await probe(cwd, "component/log-viewer", "IqujiLogViewer", 66000);
  await probe(cwd, "editor", "IqujiEditorLayout", 1000);
  await probe(cwd, "editor/text", "IqujiTextEditor", 320000, "text");
  await probe(cwd, "editor/rich-text", "IqujiRichTextEditor", 102000, "rich");
  await probe(cwd, "terminal", "IqujiTerminal", 105000, "terminal");
  await probe(cwd, "terminal/transport", "createIqujiTerminalConnection", 1500);
}

async function render(cwd) {
  await build({
    ...runtime,
    absWorkingDir: cwd,
    entryPoints: ["render.tsx"],
    outfile: "render.mjs",
    platform: "node",
    packages: "external",
  });
  const html = execFileSync(process.execPath, ["render.mjs"], {
    cwd,
    timeout: 15000,
    env: { ...process.env, NODE_ENV: "production" },
    encoding: "utf8",
  });
  assert.match(html, /Reading room/);
  assert.match(html, /Load collection/);
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Library</title>' +
    '<link rel="stylesheet" href="/client.css"><body><div id="root">' +
    html +
    '</div><script type="module" src="/client.js"></script></body></html>'
  );
}

// Only the CSS text from the clipboard crosses into this browser. The app
// runs the installed archives with no Preview modules, aliases or styles.
async function verifySkinCss(page, cwd) {
  const { createSkin, exportedSkin } = await import("../preview/src/skins.ts");
  const installed = createRequire(join(cwd, "package.json"));
  const tokens = readJSON(
    installed.resolve(packageName("theme") + "/tokens.json"),
  );
  const names = new Set(Object.keys(tokens.light));
  assert.equal(Object.keys(tokens.presets).length, 16);
  const primary = page
    .locator(".iquji-button--primary")
    .filter({ hasText: "Load collection" });
  const frame = page.locator(".iquji-table-frame").first();
  const field = page.getByRole("textbox", { name: "Book title" });
  await page.getByRole("button", { name: "Edit title" }).click();
  await expect(field).toBeVisible();
  await field.click();
  await field.fill("Meadow guide");
  await expect(field).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Done" })).toBeFocused();
  const scenarios = [
    ...Object.keys(tokens.presets).map((name) =>
      createSkin(name, "spacious"),
    ),
    {
      ...createSkin("liquid-glass", "compact"),
      color: "#164591",
      radius: 9,
      shadow: 3,
    },
  ];
  for (const skin of scenarios) {
    const { preset: name } = skin;
    const css = exportedSkin(skin);
    assert.doesNotMatch(css, /\.iquji-|\.web-|@import|url\(/);
    for (const [, key] of css.matchAll(/(--iquji-[a-z0-9-]+):/g))
      assert.ok(names.has(key), key);
    const style = await page.addStyleTag({ content: css });
    try {
      const profile = tokens.presets[name].dark;
      const radius = profile["--iquji-control-outline-radius"] ?? skin.radius + "px";
      for (const element of [primary, field]) {
        await expect(element).toHaveCSS("border-radius", radius);
        await expect(element).toHaveCSS(
          "height",
          skin.density === "compact" ? "36px" : "52px",
        );
        const key = element === primary ? "--iquji-control-shadow" : "--iquji-field-shadow";
        if (skin.shadow !== tokens.presets[name].shadow ||
            (profile[key] ?? tokens.light[key]) !== "none")
          await expect(element).not.toHaveCSS("box-shadow", "none");
        else await expect(element).toHaveCSS("box-shadow", "none");
      }
      await expect(frame).toHaveCSS(
        "border-radius",
        profile["--iquji-radius-panel"] ??
          (name === "iquji" ? "12px" : Math.round(skin.radius * 1.3) + "px"),
      );
      await expect(page.locator(".iquji-dialog__surface")).toHaveCSS(
        "border-radius",
        name === "iquji" ? "16px" : Math.round(skin.radius * 1.55) + "px",
      );
      if (["pixel", "neo-brutalism", "hand-drawn"].includes(name))
        await expect(field).toHaveCSS("border-width", "2px");
      if (name === "neumorphism") await expect(field).toHaveCSS("box-shadow", /inset/);
      if (["glassmorphism", "liquid-glass"].includes(name))
        await expect(primary).toHaveCSS("backdrop-filter", /blur/);
      if (name === "liquid-glass")
        await expect(primary).toHaveCSS("background-image", /linear-gradient/);
      if (skin.color === "#164591") {
        await expect(primary).toHaveCSS("background-color", "rgb(22, 69, 145)");
        const scope = page.locator(".library");
        await scope.evaluate((el) => {
          el.dataset.density = "spacious";
        });
        await expect(primary).toHaveCSS("height", "52px");
        await scope.evaluate((el) => {
          el.dataset.density = "standard";
        });
        await expect(primary).toHaveCSS("height", "36px");
      }
      await expect(field).toHaveValue("Meadow guide");
    } finally {
      await style.evaluate((node) => node.remove());
    }
  }
  await page.keyboard.press("Escape");
  await expect(field).toBeHidden();
  await expect(primary).toHaveCSS("background-color", "rgb(140, 28, 33)");
  await expect(primary).toHaveCSS("height", "44px");
  console.log(
    "Verified all 16 exported presets on installed buttons, fields, tables and dialogs.",
  );
}

async function browserSmoke(cwd) {
  const html = await render(cwd);
  const { outputFiles, metafile } = await build({
    ...runtime,
    absWorkingDir: cwd,
    entryPoints: ["client.tsx"],
    outdir: "dist",
    splitting: true,
    write: false,
  });
  const assets = new Map(
    outputFiles.map((file) => [
      "/" + basename(file.path),
      Buffer.from(file.contents),
    ]),
  );
  assert.ok(assets.has("/client.css"));
  const initial = {};
  function visit(path) {
    if (initial[path]) return;
    const output = metafile.outputs[path];
    initial[path] = output;
    for (const entry of output.imports) {
      if (entry.kind === "import-statement") visit(entry.path);
    }
  }
  visit("dist/client.js");
  for (const pattern of Object.values(heavy))
    assert.doesNotMatch(retained(initial), pattern);
  const errors = [];
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      colorScheme: "dark",
      viewport: { width: 1366, height: 768 },
    });
    page.setDefaultTimeout(7500);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    const loaded = new Set();
    const loadedBytes = () =>
      [...loaded].reduce((sum, file) => sum + assets.get(file).length, 0);
    const origin = "https://consumer.invalid";
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.origin === origin) {
        if (url.pathname === "/")
          return route.fulfill({ contentType: "text/html", body: html });
        const body = assets.get(url.pathname);
        if (body) loaded.add(url.pathname);
        if (body)
          return route.fulfill({
            contentType: url.pathname.endsWith(".css")
              ? "text/css"
              : "text/javascript",
            body,
          });
      }
      errors.push("Unexpected request: " + url.href);
      return route.abort();
    });
    await page.goto(origin);
    const firstLoad = loadedBytes();
    assert.ok(firstLoad > 0);
    const button = (name) => page.getByRole("button", { name, exact: true });
    await expect(page.locator(".library")).toHaveAttribute(
      "data-theme",
      "dark",
    );
    await expect(button("Load collection")).toHaveCSS(
      "background-color",
      "rgb(140, 28, 33)",
    );
    await button("Records").click();
    await expect(page.getByText("Field guide")).toBeVisible();
    await verifySkinCss(page, cwd);
    await button("Brand").click();
    await expect(page.locator(".library")).toHaveAttribute(
      "data-appearance",
      "flat",
    );
    await expect(button("Load collection")).toHaveCSS(
      "background-color",
      "rgb(22, 99, 83)",
    );
    await button("Load collection").click();
    await expect(page.getByText("Botanical studies")).toBeVisible();
    await button("Language").click();
    await expect(page.getByRole("heading", { name: "阅览室" })).toBeVisible();
    await button("Theme").click();
    await expect(page.locator(".library")).toHaveAttribute(
      "data-theme",
      "light",
    );
    await expect(page.locator("html")).not.toHaveAttribute("data-theme");

    await expect(page.getByText("Meadow guide")).toBeVisible();
    await expect(page.getByText("Collection loaded")).toBeVisible();
    for (const name of ["Shelves", "Borrowing", "Stock"]) {
      const tree = page.getByRole(name === "Stock" ? "treegrid" : "tree", {
        name,
      });
      const first = tree.locator('[aria-expanded="false"]').first();
      await first.press("ArrowRight");
      await expect(
        tree.getByText("Alpine plants", { exact: true }),
      ).toBeVisible();
    }
    await button("Text").click();
    await page.locator(".cm-content").press("X");
    await expect(page.getByText("9 characters")).toBeVisible();
    await button("Rich").click();
    await page.locator(".ProseMirror").press("X");
    await expect(page.getByText("11 characters")).toBeVisible();
    await button("Terminal").click();
    await expect(page.getByText("Connected")).toBeVisible();
    await page.locator(".xterm-helper-textarea").press("x");
    await expect(page.getByText("Received input")).toBeVisible();
    assert.ok(
      loadedBytes() > firstLoad,
      "Specialized engines should load on demand",
    );
    console.log(
      "Browser JS and CSS bytes",
      firstLoad,
      "initial,",
      loadedBytes(),
      "after interaction",
    );
    assert.deepEqual(errors, []);
  } catch (error) {
    if (errors.length) console.error(errors);
    throw error;
  } finally {
    await browser.close();
  }
}

function verifyMetadata(cwd, artifacts) {
  const installed = createRequire(join(cwd, "package.json"));
  for (const { name, version } of artifacts) {
    const path = installed.resolve(name + "/design.json");
    const design = readJSON(path);
    assert.equal(design.package, name);
    assert.equal(design.version, version);
    const versioned = new URL(design.versionedGuide);
    assert.equal(versioned.pathname, `/versions/v${version}/index.html`);
    assert.ok(versioned.hash);
    assert.deepEqual(
      design.exports,
      Object.keys(readJSON(join(dirname(path), "../package.json")).exports),
    );
    const guides = new Set([
      design.guidelines,
      design.guide,
      design.migration,
      ...design.patterns,
    ]);
    for (const component of design.components) {
      assert.ok(component.name.startsWith("Iquji") && component.category);
      assert.ok(design.exports.includes(component.entry));
      guides.add(component.guide);
    }
    for (const guide of guides) {
      assert.match(guide, /^\.\/design\/[a-z-]+\.md$/);
      assert.ok(readFileSync(resolve(dirname(path), guide), "utf8").trim());
    }
    if (name === packageName("component")) {
      for (const symbol of ["IqujiTree", "IqujiTreeList", "IqujiTreeTable"]) {
        const entry = symbol === "IqujiTreeTable" ? "./data-table" : ".";
        assert.ok(
          design.components.some(
            (item) => item.name === symbol && item.entry === entry,
          ),
          symbol,
        );
      }
      assert.ok(
        design.components.some(
          (item) =>
            item.name === "IqujiWorkbench" && item.entry === "./workbench",
        ),
      );
    }
    if (name === packageName("theme")) {
      const tokens = readJSON(installed.resolve(name + "/tokens.json"));
      assert.equal(tokens.light["--iquji-color-action-primary"], "#8c1c21");
    }
  }
}

const scratch = mkdtempSync(join(tmpdir(), "iquji-web-consumer-"));
try {
  const artifacts = packPackages(join(scratch, "packages"));
  for (const { filename } of artifacts) {
    execFileSync(
      process.execPath,
      [bin("publint/src/cli.js"), "run", filename, "--strict"],
      { stdio: "inherit" },
    );
  }
  const minimal = join(scratch, "minimal");
  install(minimal, artifacts, true);
  assert.ok(
    !existsSync(join(minimal, "node_modules", "@tanstack", "react-table")),
  );
  cpSync(join(template, "minimal.tsx"), join(minimal, "minimal.tsx"));
  typecheck(minimal, "minimal.tsx");

  const cwd = join(scratch, "full");
  install(cwd, artifacts);
  cpSync(template, cwd, { recursive: true });
  verifyMetadata(cwd, artifacts);
  typecheck(cwd, "client.tsx", "render.tsx");
  await probes(minimal, cwd);
  await browserSmoke(cwd);
  console.log(
    "Verified",
    artifacts.length,
    "installed archives, production bundles, SSR and browser hydration.",
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
