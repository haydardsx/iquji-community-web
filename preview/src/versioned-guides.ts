import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { COMMUNITY_PACKAGES } from "./catalog";
import { consumerGuide, guides } from "./guides";

type Reader = (file: string) => string;
type Entry = { entry: string; name: string; signature: string };
const stable = /^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const legacy = (tag: string) => tag.startsWith("v0.");
const escapeText = Bun.escapeHTML;

function render(
  version: string,
  read: Reader,
  zh: boolean,
  versions: string[],
  legacyLinks: string,
  archived: boolean,
) {
  const api: Record<string, Entry[]> = JSON.parse(read("docs/api.json"));
  const suffix = zh ? ".zh-CN" : "";
  const filename = zh ? "zh.html" : "index.html";
  const sections = [
    ...guides.map(([id]) => {
      // 已发布的旧版本仍从标签读取当时的使用指南。
      const source =
        id === "consumer" && !(archived && version === "v1.0.0")
          ? consumerGuide(read("UI.md"), zh)
          : read(`docs/${id}${suffix}.md`);
      const title = source.match(/^# (.+)$/m)?.[1];
      if (!title) throw new Error(`Missing heading in ${id}`);
      return { id, title, source: source.replace(/^# .+$/m, ""), entries: [] };
    }),
    ...COMMUNITY_PACKAGES.map((id) => ({
      id,
      title:
        "@iquji-community/web-" +
        (id === "appearance" ? "theme-appearance" : id),
      source: read(`${id}/README${suffix}.md`).split("\n").slice(4).join("\n"),
      entries: api[id] ?? [],
    })),
  ];
  const nav = sections
    .map(({ id, title }) => `<a href="#${id}">${escapeText(title)}</a>`)
    .join("");
  const content = sections
    .map(({ id, title, source, entries }) => {
      const body = Bun.markdown.html(source.replace(/^##/gm, "###"), {
        noHtmlBlocks: true,
        noHtmlSpans: true,
      });
      const signatures = entries
        .map(
          ({ entry, name, signature }) =>
            `<details><summary>${escapeText(name)} · ${escapeText(entry)}</summary><pre>${escapeText(signature)}</pre></details>`,
        )
        .join("");
      return `<section id="${id}"><h2>${escapeText(title)}</h2>${body}${signatures}<p><a href="#top">${zh ? "返回目录" : "Contents"} ↑</a></p></section>`;
    })
    .join("");
  const links = versions
    .map((v) =>
      v === version
        ? `<strong>${v}</strong>`
        : `<a href="../${v}/${filename}">${v}</a>`,
    )
    .join(" · ");
  return `<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; base-uri 'none'; form-action 'none'">
<title>Community Web ${version} · ${zh ? "版本指南" : "Version guide"}</title>
<link rel="stylesheet" href="../tokens.css"><link rel="stylesheet" href="../guide.css"></head>
<body id="top"><header><a href="${zh ? "/zh/" : "/"}">${zh ? "当前文档" : "Current docs"}</a>
 · <a href="${zh ? "index.html" : "zh.html"}">${zh ? "English" : "简体中文"}</a>
<h1>Community Web ${version}</h1><p>${zh ? "版本" : "Versions"} · ${links}</p>
${legacyLinks ? `<p>${zh ? "早期版本（GitHub）" : "Earlier versions on GitHub"} · ${legacyLinks}</p>` : ""}</header>
<nav>${nav}</nav><main>${content}</main></body></html>`;
}

// Read only the public guide files from stable tags on this branch.
// No builds, dependency installation or code execution from older revisions.
export function writeVersionedGuides(root: string, out: string) {
  const read = (file: string) => readFileSync(join(root, file), "utf8");
  const current = `v${JSON.parse(read("package.json")).version}`;
  if (!stable.test(current) || legacy(current))
    throw new Error("Invalid guide version");
  const git = (...args: string[]) =>
    execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const releases = existsSync(join(root, ".git"))
    ? git("tag", "--merged", "HEAD", "--sort=-version:refname")
        .split("\n")
        .filter((v) => stable.test(v))
    : [];
  // The 0.x tags predate API snapshots. Link to the public tag without
  // reading those files or copying historical content into the built site.
  const legacyLinks = releases
    .filter(legacy)
    .map(
      (tag) =>
        `<a href="https://github.com/haydardsx/iquji-community-web/tree/${tag}">${tag}</a>`,
    )
    .join(" · ");
  const versions = Array.from(
    new Set([current, ...releases.filter((tag) => !legacy(tag))]),
  );
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "tokens.css"), read("theme/src/tokens.css"));
  writeFileSync(
    join(out, "guide.css"),
    read("preview/src/styles/versioned-guide.css"),
  );
  for (const tag of versions) {
    const load = releases.includes(tag)
      ? (file: string) => git("show", `refs/tags/${tag}:${file}`)
      : read;
    const files = new Map<string, string>();
    const get: Reader = (file) => {
      const cached = files.get(file);
      if (cached !== undefined) return cached;
      const content = load(file);
      files.set(file, content);
      return content;
    };
    if (`v${JSON.parse(get("package.json")).version}` !== tag)
      throw new Error(`Mismatched package version in ${tag}`);
    const target = join(out, tag);
    mkdirSync(target, { recursive: true });
    for (const zh of [false, true]) {
      writeFileSync(
        join(target, zh ? "zh.html" : "index.html"),
        render(tag, get, zh, versions, legacyLinks, releases.includes(tag)),
      );
    }
  }
  return current;
}
