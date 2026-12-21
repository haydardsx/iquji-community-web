import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@rspress/core";
import { legacyPresets, presets, skinKey } from "./src/skins";

const origin = "https://community-web.iquji.com";
const require = createRequire(import.meta.url);

export default defineConfig({
  root: ".cache/docs",
  themeDir: "src/theme",
  title: "Iquji Community Web",
  logo: { light: "/favicon.svg", dark: "/favicon.svg", width: 28, height: 28 },
  logoText: "Iquji Community Web",
  lang: "en",
  route: { localeRedirect: "never" },
  icon: "/favicon.svg",
  globalStyles: resolve(import.meta.dirname, "src/site.css"),
  siteOrigin: origin,
  sitemap: { siteUrl: origin },
  builderConfig: {
    html: {
      tags: [
        {
          tag: "script",
          append: false,
          head: true,
          children: `(()=>{const root=document.documentElement;try{
            const skin=JSON.parse(localStorage.getItem(${JSON.stringify(skinKey)})||"null");
            const id=skin?.preset,ids=${JSON.stringify(Object.keys(presets))},legacy=${JSON.stringify(Object.fromEntries(legacyPresets))};
            root.dataset.preset=ids.includes(id)?id:Object.hasOwn(legacy,id)?legacy[id]:"iquji";
            if(["compact","standard","spacious"].includes(skin?.density))root.dataset.density=skin.density;
          }catch{}const apply=()=>{const theme=root.classList.contains("rp-dark")?"dark":"light";if(root.dataset.theme!==theme)root.dataset.theme=theme;root.style.colorScheme=theme;};apply();new MutationObserver(apply).observe(root,{attributes:true,attributeFilter:["class"]});})();`,
        },
      ],
    },
    resolve: {
      alias: {
        "web-docs-directory": resolve(
          import.meta.dirname,
          ".cache/navigation.json",
        ),
        // 本地 Query 包和预览共用同一个 React Query 上下文。
        "@tanstack/react-query$": fileURLToPath(
          import.meta.resolve("@tanstack/react-query"),
        ),
        // Rspress 的本地搜索只使用 Document。使用浏览器入口，避免编入 Node worker 的本机文件地址。
        flexsearch$: require.resolve("flexsearch"),
      },
    },
  },
  locales: [
    {
      lang: "en",
      label: "English",
      description:
        "Install and use Iquji React components, editors, themes, icons and TypeScript utilities.",
    },
    {
      lang: "zh",
      label: "简体中文",
      description:
        "安装和使用 Iquji React 组件、编辑器、主题、图标和 TypeScript 工具。",
    },
  ],
  head: [
    ({ routePath }) => [
      "link",
      { rel: "canonical", href: new URL(routePath, origin).href },
    ],
  ],
  themeConfig: {
    socialLinks: [
      {
        icon: "github",
        mode: "link",
        content: "https://github.com/haydardsx/iquji-community-web",
      },
    ],
  },
  llms: false,
  webMcp: false,
});
