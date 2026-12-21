import { IqujiIcon } from "@iquji-community/web-icons";
import {
  socialLinks,
  ThemeContext,
  useLang,
  useLocation,
} from "@rspress/core/runtime";
import {
  DocContent,
  type DocLayoutProps,
  Link,
  SvgWrapper,
  Toc,
  useDynamicToc,
  useLinkNavigate,
} from "@rspress/core/theme-original";
import { useCallback, useContext, useEffect, useRef, useState } from "react";
import data from "web-docs-directory";
import type { Section } from "../navigation";
import { AppearancePanel, StyleSheet } from "./appearance-panel";

export * from "@rspress/core/theme-original";
export { useThemeState } from "./color-mode";

function useRoute() {
  const zh = useLang() === "zh";
  const { pathname, hash } = useLocation();
  const id = pathname
    .replace(/^\/(zh\/)?/, "")
    .replace(/\.html$/, "")
    .replace(/\/$/, "");
  const section = data.sections.find((s) =>
    s.groups.some((g) => g.pages.some((p) => p.id === id)),
  );
  return {
    id,
    hash,
    section,
    zh,
    i: zh ? (0 as const) : (1 as const),
    base: zh ? "/zh/" : "/",
  };
}
function Sections() {
  const { section, i, base, zh } = useRoute();
  return (
    <nav aria-label={zh ? "主导航" : "Main"} className="web-sections">
      {data.sections.map((s) => (
        <Link
          key={s.title[1]}
          href={base + s.groups[0]?.pages[0]?.id}
          aria-current={section === s ? "true" : undefined}
        >
          {s.title[i]}
        </Link>
      ))}
    </nav>
  );
}
const normalize = (s: string) => s.toLowerCase().replace(/[\s_.-]+/g, "");
const records = data.sections.flatMap((section) =>
  section.groups.flatMap((group) =>
    group.pages.map((page) => ({
      page,
      group,
      section,
      text: normalize(
        [
          page.id,
          ...page.title,
          ...page.summary,
          page.keywords,
          ...group.title,
          ...section.title,
        ].join(" "),
      ),
    })),
  ),
);
function Search() {
  const { i, zh, base } = useRoute();
  const go = useLinkNavigate();
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selected, select] = useState(0);
  const q = normalize(query);
  const results = records
    .filter((record) => record.text.includes(q))
    .map((record) => {
      const { page } = record;
      const score =
        (!page.id.startsWith("example-") &&
          normalize(page.keywords.split(" ")[0] ?? "") === q) ||
        page.title.some((t) => normalize(t) === q) ||
        normalize(page.id.replace(/^example-/, "")) === q
          ? 0
          : page.keywords.split(" ").some((k) => normalize(k) === q)
            ? 1
            : page.title.some((t) => normalize(t).includes(q))
              ? 2
              : 3;
      return { ...record, score };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, q ? records.length : 8);
  const open = useCallback(() => {
    modal.current?.showModal();
    const list = document.getElementById("web-results");
    if (list) list.scrollTop = 0;
    input.current?.select();
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        !event.defaultPrevented &&
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k" &&
        !document.querySelector("dialog[open], [role=dialog]:not([hidden])") &&
        !event
          .composedPath()
          .some(
            (el) =>
              el instanceof Element &&
              el.matches(".review-example,.cm-editor,[contenteditable=true]"),
          )
      ) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  const label = zh ? "搜索文档" : "Search docs";
  function choose(index: number) {
    const entry = results[index];
    if (!entry) return;
    modal.current?.close();
    void go(base + entry.page.id);
  }
  return (
    <>
      <button
        type="button"
        className="web-search-btn"
        onClick={open}
        aria-label={`${label} ⌘ K`}
        aria-keyshortcuts="Meta+k Control+k"
      >
        <IqujiIcon name="search" decorative size={17} />
        <span>{label}</span>
        <kbd>⌘ K</kbd>
      </button>
      <dialog
        className="web-search"
        ref={modal}
        aria-label={label}
        onClose={() => {
          setQuery("");
          select(0);
        }}
      >
        <div className="web-search-field">
          <IqujiIcon name="search" decorative size={20} />
          <input
            ref={input}
            type="search"
            role="combobox"
            aria-label={label}
            placeholder={
              zh
                ? "搜索组件、用法或软件包"
                : "Search components, guides or packages"
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              select(0);
              const list = document.getElementById("web-results");
              if (list) list.scrollTop = 0;
            }}
            aria-expanded={true}
            aria-controls="web-results"
            aria-activedescendant={
              results.length ? `result-${selected}` : undefined
            }
            onKeyDown={(event) => {
              if (event.nativeEvent.isComposing || !results.length) return;
              if (event.key === "Enter") {
                event.preventDefault();
                choose(selected);
              }
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const next =
                  (selected +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    results.length) %
                  results.length;
                select(next);
                document
                  .getElementById(`result-${next}`)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button
            type="button"
            aria-label={zh ? "Esc 关闭搜索" : "Esc Close search"}
            onClick={() => modal.current?.close()}
          >
            Esc
          </button>
        </div>
        <div
          role="listbox"
          id="web-results"
          aria-label={zh ? "搜索结果" : "Search results"}
        >
          {results.map(({ page, group, section }, index) => (
            <div
              role="option"
              tabIndex={-1}
              key={page.id}
              id={`result-${index}`}
              aria-selected={index === selected}
              onPointerMove={() => select(index)}
              onClick={() => choose(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter") choose(index);
              }}
            >
              <span>
                {section.title[i]}
                {group.title[i] !== section.title[i]
                  ? ` / ${group.title[i]}`
                  : ""}
              </span>
              <strong>{page.title[i]}</strong>
              <p>{page.summary[i]}</p>
            </div>
          ))}
        </div>
        {!results.length && (
          <p role="status">
            {zh
              ? "没有找到结果，试试简短的名称或 API。"
              : "No matches. Try a shorter name or an API."}
          </p>
        )}
      </dialog>
    </>
  );
}
function Sidebar({ section }: { section: Section }) {
  const { id, base, i, zh } = useRoute();
  const ref = useRef<HTMLElement>(null);
  const key = `web:nav:${section.title[1]}`;
  const grouped = section === data.sections[1];
  const active = section.groups.findIndex((g) =>
    g.pages.some((p) => p.id === id),
  );
  const [expanded, setExpanded] = useState<number[]>([active]);
  useEffect(() => {
    const nav = ref.current;
    if (!nav) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) ?? "[]") as number[];
      const next = [...new Set([...saved, active])];
      setExpanded(next);
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {
      setExpanded([active]);
    }
    const frame = requestAnimationFrame(() => {
      try {
        nav.scrollTop = Number(sessionStorage.getItem(`${key}:scroll`));
      } catch {}
      const current = nav.querySelector('[aria-current="page"]');
      if (current) {
        const { top, bottom } = current.getBoundingClientRect();
        const box = nav.getBoundingClientRect();
        if (top < box.top || bottom > box.bottom)
          nav.scrollTop += top - box.top - box.height / 3;
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [active, key]);
  function toggle(idx: number) {
    const next = expanded.includes(idx)
      ? expanded.filter((n) => n !== idx)
      : [...expanded, idx];
    setExpanded(next);
    try {
      sessionStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return (
    <nav
      className="web-sidebar"
      aria-label={zh ? "分区目录" : "Section navigation"}
      ref={ref}
      onScroll={(event) => {
        try {
          sessionStorage.setItem(
            `${key}:scroll`,
            String(event.currentTarget.scrollTop),
          );
        } catch {}
      }}
    >
      {section.groups.map((group, index) => {
        const collapse = grouped && index > 0;
        const open = !collapse || expanded.includes(index);
        return (
          <div
            key={group.title[1]}
            className={collapse ? "web-group" : undefined}
          >
            {collapse ? (
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggle(index)}
              >
                {group.title[i]}
                <IqujiIcon
                  decorative
                  name={open ? "chevron-down" : "chevron-right"}
                  size={16}
                />
              </button>
            ) : (
              !grouped && <strong>{group.title[i]}</strong>
            )}
            {open &&
              group.pages.map((page) => (
                <Link
                  href={base + page.id}
                  key={page.id}
                  aria-current={id === page.id ? "page" : undefined}
                >
                  {page.title[i]}
                </Link>
              ))}
          </div>
        );
      })}
    </nav>
  );
}

export function Nav() {
  const { id, section, base, zh, hash } = useRoute();
  const [anchor, setAnchor] = useState("");
  useEffect(() => {
    setAnchor(hash);
  }, [hash]);
  const drawer = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const versions = useRef<HTMLDetailsElement>(null);
  const { theme, setTheme } = useContext(ThemeContext);
  const dark = theme === "dark";
  const close = zh ? "关闭目录" : "Close navigation";
  useEffect(() => {
    const hide = (event: Event) => {
      if (
        !(
          event.target instanceof Element &&
          event.target.closest(".web-drawer a, .web-tools details a")
        )
      )
        return;
      drawer.current?.close();
      if (versions.current) versions.current.open = false;
    };
    document.addEventListener("click", hide, true);
    const outside = (e: Event) => {
      if (versions.current && !versions.current.contains(e.target as Node))
        versions.current.open = false;
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && versions.current?.open) {
        versions.current.open = false;
        versions.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("click", hide, true);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);
  if (id.startsWith("review-")) return null;
  return (
    <header className="web-header">
      <StyleSheet />
      <div className="web-bar">
        <button
          className="web-menu"
          type="button"
          aria-label={zh ? "打开目录" : "Open navigation"}
          onClick={() => {
            drawer.current?.showModal();
            setDrawerOpen(true);
          }}
        >
          <IqujiIcon name="menu" decorative size={20} />
        </button>
        <Link className="web-logo" href={base}>
          <img src="/favicon.svg" width="26" height="26" alt="" />
          Iquji<span>Community Web</span>
        </Link>
        <Sections />
        <div className="web-tools">
          <Search />
          <AppearancePanel zh={zh} />
          <Link
            aria-label={zh ? "English" : "简体中文"}
            href={(zh ? "/" : "/zh/") + id + anchor}
          >
            <IqujiIcon name="languages" decorative size={19} />
          </Link>
          <button
            type="button"
            aria-label={
              dark
                ? zh
                  ? "浅色主题"
                  : "Light theme"
                : zh
                  ? "深色主题"
                  : "Dark theme"
            }
            onClick={() => setTheme?.(dark ? "light" : "dark")}
          >
            <IqujiIcon name={dark ? "sun" : "moon"} decorative size={18} />
          </button>
          <details ref={versions}>
            <summary>
              {data.version}
              <IqujiIcon name="chevron-down" size={14} decorative />
            </summary>
            <div>
              <Link href={`${base}migration`}>
                {zh ? "版本升级" : "Upgrade guide"}
              </Link>
              <a href={`/versions/${data.version}/${zh ? "zh" : "index"}.html`}>
                {zh ? "历史版本与指南" : "Versions and guides"}
              </a>
            </div>
          </details>
          <a
            className="web-github"
            aria-label="GitHub"
            href="https://github.com/haydardsx/iquji-community-web"
          >
            <SvgWrapper
              icon={socialLinks.github ?? ""}
              width={19}
              height={19}
            />
          </a>
        </div>
      </div>
      <dialog
        className="web-drawer"
        aria-label={zh ? "文档目录" : "Navigation"}
        ref={drawer}
        onClose={() => setDrawerOpen(false)}
      >
        <button
          type="button"
          aria-label={close}
          onClick={() => drawer.current?.close()}
        >
          <IqujiIcon decorative name="close" size={20} />
        </button>
        <Sections />
        {drawerOpen && section && <Sidebar key={id} section={section} />}
        <a href="https://github.com/haydardsx/iquji-community-web">GitHub</a>
      </dialog>
    </header>
  );
}
export function DocLayout({ components }: DocLayoutProps) {
  const { section, zh, id } = useRoute();
  return (
    <div className="web-docs">
      {section && <Sidebar key={id} section={section} />}
      <main className="web-main">
        <div className="rp-doc rspress-doc">
          <DocContent components={components} />
        </div>
      </main>
      <PageOutline zh={zh} />
    </div>
  );
}

// Only document headings belong in navigation. Observing live editor DOM here
// would cause the MDX page to remount on each editor initialization.
function PageOutline({ zh }: { zh: boolean }) {
  if (useDynamicToc().length < 3) return null;
  return (
    <aside className="web-toc">
      <strong>{zh ? "本页内容" : "On this page"}</strong>
      <div className="rp-doc-layout__outline">
        <Toc />
      </div>
    </aside>
  );
}
