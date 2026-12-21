import { expect, spyOn, test } from "bun:test";
import * as childProcess from "node:child_process";
import * as fs from "node:fs";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { COMMUNITY_PACKAGES } from "./catalog";
import { guides } from "./guides";
import { writeVersionedGuides } from "./versioned-guides";

test("版本指南固定已发布快照并保留当前版本的双语入口", () => {
  const repo = mkdtempSync(join(tmpdir(), "guide-test-"));
  const out = join(repo, "out");
  const published = new Map<string, string>();
  const snapshot = (path: string, data: string) => {
    published.set(path, data);
    writeFileSync(join(repo, path), data);
  };
  const exists = fs.existsSync;
  const hasRepository = spyOn(fs, "existsSync").mockImplementation(
    (file) => file === join(repo, ".git") || exists(file),
  );
  const processReader: {
    execFileSync(
      command: string,
      args: readonly string[],
      options: { cwd: string; encoding: "utf8" },
    ): string;
  } = childProcess;
  const git = spyOn(processReader, "execFileSync").mockImplementation(
    (command, args, options) => {
      expect(command).toBe("git");
      expect(options).toEqual({ cwd: repo, encoding: "utf8" });
      if (args[0] === "tag") {
        expect(args).toEqual([
          "tag",
          "--merged",
          "HEAD",
          "--sort=-version:refname",
        ]);
        return "v1.0.0\nv0.4.2\nv0.3.0\nv0.10.0-beta\nv0.01.0\nv0.1.0/path\n";
      }
      const prefix = "refs/tags/v1.0.0:";
      if (
        args[0] === "show" &&
        args.length === 2 &&
        args[1]?.startsWith(prefix)
      ) {
        const content = published.get(args[1].slice(prefix.length));
        if (content !== undefined) return content;
      }
      throw new Error("Unexpected snapshot request");
    },
  );
  const load = (path: string) => readFileSync(join(out, path), "utf8");
  try {
    for (const dir of [
      "theme/src",
      "preview/src/styles",
      "docs",
      ...COMMUNITY_PACKAGES,
    ])
      mkdirSync(join(repo, dir), { recursive: true });
    snapshot("theme/src/tokens.css", "");
    snapshot("preview/src/styles/versioned-guide.css", "");
    snapshot("package.json", JSON.stringify({ version: "1.0.0" }));
    snapshot(
      "docs/api.json",
      JSON.stringify({
        theme: [
          { entry: ".", name: "IqujiExample", signature: "Array<string>" },
        ],
      }),
    );
    for (const suffix of ["", ".zh-CN"]) {
      for (const [id] of guides)
        snapshot(`docs/${id}${suffix}.md`, `# ${id}${suffix}\n\nOriginal text`);
      for (const pkg of COMMUNITY_PACKAGES)
        snapshot(`${pkg}/README${suffix}.md`, `# ${pkg}\n\nLanguage\n\nUsage`);
    }
    writeFileSync(
      join(repo, "UI.md"),
      "# Edited\n\nRevised\n<!-- zh-CN -->\n# 新版\n\n新版规范",
    );
    writeFileSync(
      join(repo, "package.json"),
      JSON.stringify({ version: "1.1.1" }),
    );
    writeVersionedGuides(repo, out);
    expect(load("v1.0.0/index.html")).not.toContain("Revised");
    expect(load("v1.0.0/index.html")).toContain("Array&lt;string&gt;");
    expect(load("v1.1.1/index.html")).toContain("Revised");
    expect(load("v1.1.1/zh.html")).toContain("../v1.0.0/zh.html");
    expect(load("v1.0.0/zh.html")).toContain("consumer.zh-CN");
    for (const version of ["v1.1.1", "v1.0.0"]) {
      for (const filename of ["index.html", "zh.html"]) {
        const html = load(`${version}/${filename}`);
        expect(html).toContain(
          filename === "zh.html"
            ? "早期版本（GitHub）"
            : "Earlier versions on GitHub",
        );
        for (const tag of ["v0.4.2", "v0.3.0"]) {
          expect(html).toContain(
            `href="https://github.com/haydardsx/iquji-community-web/tree/${tag}">${tag}</a>`,
          );
        }
        expect(html).not.toContain("../v0.");
        expect(html).not.toMatch(/v0\.10\.0-beta|v0\.01\.0|v0\.1\.0\/path/);
      }
    }
    expect(fs.readdirSync(out).sort()).toEqual([
      "guide.css",
      "tokens.css",
      "v1.0.0",
      "v1.1.1",
    ]);
  } finally {
    git.mockRestore();
    hasRepository.mockRestore();
    rmSync(repo, { recursive: true, force: true });
  }
});
