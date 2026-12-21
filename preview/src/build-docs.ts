import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { resolve } from "node:path";
import { COMMUNITY_PACKAGES } from "./catalog";
import { getExampleSources } from "./example-source";
import { consumerGuide, guides } from "./guides";
import { previewTexts } from "./i18n/catalog-text";
import { componentPreviews, previewModules } from "./previews";
import { writeVersionedGuides } from "./versioned-guides";

const api = JSON.parse(
  readFileSync(resolve(import.meta.dir, "../../docs/api.json"), "utf8"),
) as Record<
  string,
  { entry: string; name: string; signature: string; sourcePath: string }[]
>;
const root = resolve(import.meta.dir, "../..");
const docs = resolve(root, "preview/.cache/docs");
rmSync(docs, { recursive: true, force: true });
mkdirSync(resolve(docs, "public"), { recursive: true });
copyFileSync(
  resolve(root, "preview/public/favicon.svg"),
  resolve(docs, "public/favicon.svg"),
);

copyFileSync(
  resolve(root, "component/LICENSE"),
  resolve(docs, "public/LICENSE-iquji-community-web-component.txt"),
);
copyFileSync(
  resolve(root, "terminal/LICENSE"),
  resolve(docs, "public/LICENSE-iquji-community-web-terminal.txt"),
);

const version = writeVersionedGuides(root, resolve(docs, "public/versions"));

import { getComponentGuide } from "./component-guide";
import { guideIntro, lessons } from "./lessons";
import {
  type Article,
  componentGroups,
  directory,
  type Label,
  packageName,
  packages,
} from "./navigation";
import { patterns } from "./patterns";

const articles = new Map<string, Article>();
const gallery = 'import PatternGallery from "../../../src/PatternGallery";';
const fence = (lang: string, code: string) =>
  `\`\`\`\`${lang}\n${code.trimEnd()}\n\`\`\`\``;
for (const language of ["en", "zh"] as const) {
  const zh = language === "zh";
  const i = zh ? 0 : 1;
  const link = (id: string) => (zh ? "/zh/" : "/") + id;
  const dir = resolve(docs, language);
  mkdirSync(dir);
  function page(
    id: string,
    title: Label,
    summary: Label,
    body: string[],
    keywords = "",
    options = "",
  ) {
    const entry = { id, title, summary, keywords };
    articles.set(id, entry);
    const meta = `---\ntitle: ${JSON.stringify(title[i])}\ndescription: ${JSON.stringify(summary[i])}\n${options}---`;
    writeFileSync(
      resolve(dir, `${id}.mdx`),
      [meta, ...body].filter(Boolean).join("\n\n"),
    );
  }
  const sources = getExampleSources(language);
  for (const item of componentPreviews) {
    const id = item.id;
    const pkg = item.packageId ?? "component";
    const { nameZh, nameEn, descZh, descEn, keywords } = previewTexts[id];
    const group = Object.keys(previewModules).find((key) =>
      previewModules[key]?.includes(item),
    );
    const source = sources.get(id);
    if (!group || !source) throw Error(`Missing preview ${id}`);
    const { symbols, related, markdown } = getComponentGuide(
      id,
      language,
      source,
    );
    const details =
      id === "theme-preferences"
        ? [
            "<details>\n<summary>" +
              (zh
                ? "开发说明 · 避免打开页面时闪烁"
                : "Developer notes · Prevent a flash on page load") +
              "</summary>",
            zh
              ? "浏览器第一次绘制页面前，先读取保存的偏好和系统主题。在服务端输出的 head 中放入首帧脚本，应用挂载后使用相同的初始设置。"
              : "Set the theme before the first paint. Include the prepaint script in the server-rendered head and use the same initial settings at mount.",
            fence(
              "tsx",
              'import { IqujiThemePrepaintScript } from "@iquji-community/web-theme";\n\n<IqujiThemePrepaintScript defaultMode="system" density="standard" />',
            ),
            "</details>",
          ]
        : [];
    const pattern = id.includes("settings")
      ? "settings"
      : item.category === "表单"
        ? "edit"
        : item.category === "布局与桌面"
          ? "workbench"
          : id.startsWith("tree")
            ? "master"
            : "list";
    const example = `example-${id}`;
    page(
      example,
      [nameZh, nameEn],
      [descZh, descEn],
      [
        'import Example from "../../../src/Example";',
        `<span id="${example}" />`,
        `# ${zh ? nameZh : nameEn}`,
        `<code className="guide-symbol">${symbols[0]}</code>`,
        zh ? descZh : descEn,
        zh ? "## 交互示例" : "## Interactive example",
        `<Example group="${group}" id="${id}" language="${language}">`,
        fence("tsx", source),
        "</Example>",
        ...details,
        id === "workbench"
          ? ["page", "full", "window"]
              .map(
                (mode, j) =>
                  `[${(zh ? ["普通页面", "全页工作台", "窗口装饰"] : ["Page", "Full screen", "Window"])[j]}](${link(`review-${mode}`)})`,
              )
              .join(" · ")
          : "",
        markdown,
        zh ? "## 相关组件与示例" : "## Related components and pages",
        [
          ...related.map(
            (key) =>
              `[${zh ? previewTexts[key].nameZh : previewTexts[key].nameEn}](${link(`example-${key}`)})`,
          ),
          `[${patterns[pattern][i]}](${link(`pattern-${pattern}`)})`,
          `[${packageName(pkg)}](${link(pkg)})`,
        ].join(" · "),
      ],
      [...symbols, keywords, item.keywords, packageName(pkg)].join(" "),
    );
  }
  for (const pkg of COMMUNITY_PACKAGES) {
    const [label, description] = packages[pkg];
    const name = packageName(pkg);
    const entries = api[pkg] ?? [];
    const exports = Object.keys(
      JSON.parse(readFileSync(resolve(root, pkg, "package.json"), "utf8"))
        .exports,
    );
    const archive = `/versions/${version}/${zh ? "zh" : "index"}.html#${pkg}`;
    const demos = componentPreviews.filter(
      (item) => (item.packageId ?? "component") === pkg,
    );
    page(
      pkg,
      label,
      description,
      [
        `# ${label[i]}`,
        description[i],
        fence("sh", `npm install ${name}`),
        zh ? "## 交互示例" : "## Interactive examples",
        demos
          .map(({ id }) => {
            const entry = articles.get(`example-${id}`);
            return `- [${entry?.title[i]}](${link(`example-${id}`)}) — ${entry?.summary[i]}`;
          })
          .join("\n"),
        zh ? "## 导入路径" : "## Imports",
        exports.map((path) => `- \`${name}${path.slice(1)}\``).join("\n"),
        `<a href="${archive}">${zh ? "查看完整软件包说明" : "Read the package guide"}</a>`,
      ],
      [name, ...entries.map((x) => x.name)].join(" "),
    );
  }
  for (const [id, en, cn] of guides) {
    const markdown =
      id === "consumer"
        ? consumerGuide(readFileSync(resolve(root, "UI.md"), "utf8"), zh)
        : readFileSync(
            resolve(root, "docs", id + (zh ? ".zh-CN.md" : ".md")),
            "utf8",
          ).trim();
    const body = markdown.replace(/^# .+\n/, "");
    const heading = zh ? cn : en;
    if (id === "patterns") {
      const table = body.slice(body.indexOf("\n|"));
      const rows = table.trim().split("\n").slice(2);
      for (const [idx, [key, title]] of Object.entries(patterns).entries()) {
        const description = rows[idx]?.split("|").at(-2)?.trim() || title[i];
        const pageId = `pattern-${key}`;
        const summary: Label = articles.get(pageId)?.summary ?? [
          title[0],
          title[1],
        ];
        const localized: Label = zh
          ? [description, summary[1]]
          : [summary[0], description];
        page(pageId, title, localized, [
          gallery,
          `# ${title[i]}`,
          description,
          `<PatternGallery language="${language}" initial="${key}" />`,
          ["workbench", "desktop", "workspace"].includes(key)
            ? `[${zh ? "打开文档审阅工作台" : "Open the document workbench"}](${link(key === "desktop" ? "review-window" : "review-full")})`
            : "",
        ]);
      }
      page(id, [cn, en], guideIntro[id] as Label, [
        gallery,
        `# ${heading}`,
        body.slice(0, body.indexOf("\n|")),
        `<PatternGallery language="${language}" />`,
        zh ? "## 如何选择页面" : "## Choosing a page",
        table,
      ]);
    } else {
      articles.set(id, {
        id,
        title: [cn, en],
        summary: guideIntro[id] as Label,
        keywords: markdown
          .split("\n")
          .filter((s) => s.startsWith("#"))
          .join(" "),
      });
      writeFileSync(resolve(dir, `${id}.md`), `# ${heading}\n${body}`);
    }
  }
  for (const [mode, title] of Object.entries({
    full: ["全页工作台", "Full workbench"],
    page: ["普通页面", "Review page"],
    window: ["窗口模式", "Desktop window"],
  } as const)) {
    page(
      `review-${mode}`,
      title,
      ["浏览和编辑示例文档。", "Browse and edit sample documents."],
      [
        'import ReviewPage from "../../../src/Review";',
        `<ReviewPage language="${language}" mode="${mode}" />`,
      ],
      "Document Review 文档审阅",
      "pageType: custom\nnavbar: false\n",
    );
  }
  const next: Record<string, string[]> = {
    start: ["install", "first-page", "packages", "components", "patterns"],
    install: ["first-page", "packages"],
    "first-page": ["example-button", "pattern-edit"],
    ai: ["consumer", "quality"],
    density: ["example-theme-preferences", "example-theme-appearance"],
    color: ["brand", "tokens"],
    brand: ["example-theme-preferences", "tokens"],
  };
  const links = (ids: string[]) =>
    ids
      .map((id) => {
        const item = articles.get(id);
        if (!item) throw Error(id);
        return `- [${item.title[i]}](${link(id)}) — ${item.summary[i]}`;
      })
      .join("\n");
  for (const [id, [title, summary, lang, code]] of Object.entries(lessons))
    articles.set(id, {
      id,
      title,
      summary,
      keywords: code && lang === "css" ? code : "",
    });
  for (const [id, [title, summary, lang, code]] of Object.entries(lessons)) {
    const body = [`# ${title[i]}`, summary[i]];
    if (lang && code) body.push(fence(lang, code));
    if (id === "components")
      for (const [group, ids] of componentGroups)
        body.push(`## ${group[i]}`, links(ids.map((id) => `example-${id}`)));
    else if (id === "packages" || id === "reference")
      body.push(links(Object.keys(packages)));
    else body.push(links(next[id] ?? ["tokens", "example-theme-preferences"]));
    page(id, title, summary, body, articles.get(id)?.keywords);
  }
  const catalog = componentPreviews.map(({ id }) => ({
    id,
    name: articles.get(`example-${id}`)?.title[i],
  }));
  const packageList = COMMUNITY_PACKAGES.map((id) => ({
    id,
    description: packages[id][1][i],
  }));
  writeFileSync(
    resolve(dir, "index.mdx"),
    [
      "---\ntitle: Iquji Community Web\npageType: custom\n---",
      'import HomeShowcase from "../../../src/HomeShowcase";',
      `<HomeShowcase language="${language}" packages={${JSON.stringify(packageList)}} examples={${JSON.stringify(catalog)}} />`,
    ].join("\n\n"),
  );
  writeFileSync(
    resolve(dir, "_meta.json"),
    JSON.stringify(["index", ...articles.keys()]),
  );
}
writeFileSync(
  resolve(docs, "../navigation.json"),
  JSON.stringify(directory(version, articles)),
);
