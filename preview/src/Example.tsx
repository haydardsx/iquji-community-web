import { IqujiIcon } from "@iquji-community/web-icons";
import { BrowserOnly } from "@rspress/core/runtime";
import { lazy, type ReactNode, useEffect, useRef, useState } from "react";
import type { ComponentPreviewId } from "./catalog";

const LiveExample = lazy(() => import("./LiveExample"));

export default function Example({
  id,
  language,
  children,
  group,
}: {
  id: ComponentPreviewId;
  language: "en" | "zh";
  children: ReactNode;
  group: import("./LiveExample").PreviewGroup;
}) {
  const zh = language === "zh";
  const host = useRef<HTMLDivElement>(null);
  const [full, expand] = useState(false);
  const [copy, setCopy] = useState("");
  useEffect(() => {
    if (!full) return;
    const wrapper = host.current;
    const outside: HTMLElement[] = [];
    let node: HTMLElement | null = wrapper;
    while (node && node !== document.body) {
      for (const sibling of node.parentElement?.children ?? [])
        if (
          sibling !== node &&
          sibling instanceof HTMLElement &&
          !sibling.inert
        ) {
          sibling.inert = true;
          outside.push(sibling);
        }
      node = node.parentElement;
    }
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !wrapper?.querySelector('[role="dialog"],[role="menu"]')
      )
        expand(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      for (const item of outside) item.inert = false;
    };
  }, [full]);
  async function copySource() {
    const code = host.current?.querySelector(".guide-example__source pre code");
    try {
      if (!code?.textContent) throw Error("Missing example");
      await navigator.clipboard.writeText(code.textContent);
      setCopy(zh ? "已复制" : "Copied");
    } catch {
      setCopy(zh ? "复制失败" : "Copy failed");
    }
    setTimeout(() => setCopy(""), 1800);
  }
  return (
    <div
      ref={host}
      className="guide-example"
      data-example={id}
      data-expanded={full}
    >
      <div className="example-actions">
        <button type="button" onClick={copySource}>
          <IqujiIcon decorative name="copy" size={16} />
          {copy || (zh ? "复制代码" : "Copy code")}
        </button>
        <button type="button" onClick={() => expand(!full)}>
          <IqujiIcon
            decorative
            name={full ? "minimize" : "maximize"}
            size={16}
          />
          {full
            ? zh
              ? "退出全屏"
              : "Exit full screen"
            : zh
              ? "全屏预览"
              : "Full screen"}
        </button>
      </div>
      <div className="guide-example__preview rp-not-doc">
        <BrowserOnly
          fallback={
            <p className="guide-example__loading" role="status">
              {language === "en" ? "Loading preview…" : "正在载入预览…"}
            </p>
          }
        >
          {() => <LiveExample id={id} group={group} language={language} />}
        </BrowserOnly>
      </div>
      <details className="guide-example__source">
        <summary>
          <IqujiIcon decorative name="code" size={16} />
          {language === "en" ? "View code" : "查看代码"}
          <IqujiIcon decorative name="chevron-down" size={15} />
        </summary>
        {children}
      </details>
    </div>
  );
}
