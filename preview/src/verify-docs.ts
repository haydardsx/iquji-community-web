import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { COMMUNITY_PACKAGES } from "./catalog";
import { guides } from "./guides";
import { getPreviewText } from "./i18n/catalog-text";
import type { Directory } from "./navigation";
import { componentPreviews } from "./previews";

const build = resolve(import.meta.dir, "../doc_build");
const origin = "https://community-web.iquji.com";
const languages = ["en", "zh"] as const;
const { version } = JSON.parse(
  readFileSync(resolve(build, "../../package.json"), "utf8"),
);
const current = `v${version}`;
const directory: Directory = JSON.parse(
  readFileSync(resolve(build, "../.cache/navigation.json"), "utf8"),
);
assert.equal(directory.version, current, "导航目录与当前版本不一致");
const ids = new Set(["index"]);
for (const section of directory.sections) {
  for (const group of section.groups) {
    for (const { id, title, summary } of group.pages) {
      assert.match(id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      assert.ok(!ids.has(id), `导航目录重复注册 ${id}`);
      for (const i of [0, 1] as const) {
        assert.ok(title[i]?.trim() && summary[i]?.trim(), `缺少翻译 ${id}`);
      }
      ids.add(id);
    }
  }
}

const pageURL = (language: "en" | "zh", id: string) =>
  `${origin}/${language === "zh" ? "zh/" : ""}${id === "index" ? "" : id}`;
const registered = languages.flatMap((language) =>
  Array.from(ids, (id) => pageURL(language, id)),
);
const sitemap = readFileSync(resolve(build, "sitemap.xml"), "utf8");
const published = Array.from(
  sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
  ([, url]) => url,
);
assert.deepEqual(
  published.sort(),
  registered.sort(),
  "站点地图与双语导航目录不一致",
);
const routes = new Set(registered);
const examples = new Map(
  componentPreviews.map((item) => [`example-${item.id}`, item]),
);

for (const language of languages) {
  const zh = language === "zh";
  const prefix = zh ? "zh/" : "";
  const locale = zh ? "zh-CN" : "en-US";
  const file = zh ? "zh.html" : "index.html";
  for (const id of ids) {
    const url = pageURL(language, id);
    const html = readFileSync(resolve(build, `${prefix}${id}.html`), "utf8");
    const canonical: string[] = [];
    const alternatives = new Map<string, string>();
    const anchors = new Set<string>();
    new HTMLRewriter()
      .on("link[rel][href]", {
        element(node) {
          const href = node.getAttribute("href") ?? "";
          const rel = node.getAttribute("rel");
          if (rel === "canonical") canonical.push(href);
          const lang = node.getAttribute("hreflang");
          if (rel === "alternate" && lang) alternatives.set(lang, href);
        },
      })
      .on("a[href]", {
        element(node) {
          const href = node.getAttribute("href");
          if (href) anchors.add(href);
        },
      })
      .transform(html);
    assert.ok(
      html.includes(`<html lang="${language}"`),
      `页面语言不匹配 ${url}`,
    );
    assert.deepEqual(canonical, [url], `规范地址不匹配 ${url}`);
    for (const lang of languages)
      assert.equal(
        alternatives.get(lang),
        pageURL(lang, id),
        `缺少 ${lang} 语言链接 ${url}`,
      );
    for (const href of anchors) {
      const target = new URL(href, url);
      if (target.origin !== origin || target.pathname.startsWith("/versions/"))
        continue;
      assert.ok(
        routes.has(origin + target.pathname),
        `${url} 指向未注册页面 ${target.pathname}`,
      );
    }
    if (id === "index") assert.ok(anchors.has(`/versions/${current}/${file}`));
    for (const item of componentPreviews) {
      if ((item.packageId ?? "component") !== id) continue;
      const page = `example-${item.id}`;
      assert.ok(
        ids.has(page) && anchors.has(`/${prefix}${page}`),
        `${url} 缺少示例入口 ${page}`,
      );
    }
    const example = examples.get(id);
    if (example) {
      assert.ok(
        html.includes(
          getPreviewText(example, locale).name.replaceAll("&", "&amp;"),
        ),
        url,
      );
      assert.ok(html.includes(`data-example="${example.id}"`), url);
      assert.ok(html.includes("rp-codeblock language-tsx"), url);
      assert.equal(
        html.match(/<details class="guide-example__source">/g)?.length,
        1,
        url,
      );
    }
  }

  const archive = readFileSync(
    resolve(build, "versions", current, file),
    "utf8",
  );
  assert.ok(archive.includes(`<h1>Community Web ${current}</h1>`));
  for (const section of [...COMMUNITY_PACKAGES, ...guides.map(([id]) => id)]) {
    assert.ok(ids.has(section), `导航目录缺少 ${section}`);
    assert.ok(archive.includes(`<section id="${section}">`), section);
  }
  assert.ok(archive.includes("IqujiWorkbench"));
}
console.log(`Verified ${registered.length} bilingual documentation URLs.`);
