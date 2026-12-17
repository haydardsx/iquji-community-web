import { afterEach, expect, mock, test } from "bun:test";
import { fileURLToPath } from "node:url";
import { act, StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { IqujiTerminal, type IqujiTerminalSurface } from "./index.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const device = (
  window as unknown as {
    happyDOM: { settings: { device: { prefersColorScheme: string } } };
  }
).happyDOM.settings.device;
const originalScheme = device.prefersColorScheme;
const rootAttributes = ["data-theme", "data-density"].map(
  (name) => [name, document.documentElement.getAttribute(name)] as const,
);
const styles: HTMLStyleElement[] = [];
let root: Root | undefined;

afterEach(async () => {
  if (root) await act(async () => root?.unmount());
  root = undefined;
  for (const style of styles.splice(0)) style.remove();
  device.prefersColorScheme = originalScheme;
  for (const [name, value] of rootAttributes) {
    if (value === null) document.documentElement.removeAttribute(name);
    else document.documentElement.setAttribute(name, value);
  }
  document.body.replaceChildren();
});

function mountRoot() {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  return { host, view: root };
}

async function applyStyles() {
  const result = await Bun.build({
    entrypoints: [fileURLToPath(new URL("./styles.css", import.meta.url))],
    target: "browser",
  });
  if (!result.success || !result.outputs[0])
    throw new AggregateError(result.logs, "终端样式出口构建失败");
  const style = document.createElement("style");
  style.textContent = await result.outputs[0].text();
  document.head.append(style);
  styles.push(style);
}

async function waitFor<T>(
  probe: () => T | null | undefined | false,
  label: string,
) {
  const deadline = Date.now() + 2000;
  for (;;) {
    const value = probe();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`等待超时：${label}`);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

async function mountTerminal() {
  const { host, view } = mountRoot();
  let attach: ((surface: IqujiTerminalSurface) => void) | undefined;
  const attached = new Promise<IqujiTerminalSurface>((resolve) => {
    attach = resolve;
  });
  const connect = (surface: IqujiTerminalSurface) => {
    attach?.(surface);
    return () => {};
  };
  await act(async () => {
    view.render(
      <IqujiTerminal label="主题终端" connect={connect} onError={() => {}} />,
    );
  });
  await attached;
  return { host, view };
}

test("终端传输 UTF-8 输入和输出，更新标签时保留会话，卸载时断开", async () => {
  const { host, view } = mountRoot();
  const input: number[][] = [];
  const disconnect = mock();
  let connectCount = 0;
  let attach: (surface: IqujiTerminalSurface) => void;
  let fail: (error: Error) => void;
  const attached = new Promise<IqujiTerminalSurface>((resolve, reject) => {
    attach = resolve;
    fail = reject;
  });
  const onError = () => fail(new Error("终端初始化失败"));
  const connect = (surface: IqujiTerminalSurface) => {
    connectCount++;
    const unsubscribe = surface.onData((data) => input.push([...data]));
    attach(surface);
    return () => {
      unsubscribe();
      disconnect();
    };
  };
  const render = async (label: string) => {
    await act(async () => {
      view.render(
        <StrictMode>
          <IqujiTerminal label={label} connect={connect} onError={onError} />
        </StrictMode>,
      );
    });
  };

  await render("示例终端");
  const surface = await attached;
  expect(connectCount).toBe(1);
  expect(surface.getSize().cols).toBeGreaterThan(0);
  expect(surface.getSize().rows).toBeGreaterThan(0);
  const textarea = host.querySelector("textarea");
  expect(textarea?.getAttribute("aria-label")).toBe("示例终端");
  expect(textarea?.getAttribute("aria-keyshortcuts")).toBe("Shift+Tab");

  const clipboardData = new DataTransfer();
  clipboardData.setData("text/plain", "你好");
  textarea?.dispatchEvent(
    new ClipboardEvent("paste", { bubbles: true, clipboardData }),
  );
  expect(input).toEqual([[228, 189, 160, 229, 165, 189]]);

  const rows = host.querySelector(".xterm-rows");
  if (!rows) throw new Error("缺少终端输出区域");
  const output = new Promise<string>((resolve) => {
    const observer = new MutationObserver(() => {
      const content = rows.textContent;
      if (!content?.includes("终端输出")) return;
      observer.disconnect();
      resolve(content);
    });
    observer.observe(rows, { childList: true, subtree: true });
  });
  surface.write(new TextEncoder().encode("终端输出"));
  expect(await output).toContain("终端输出");

  await render("重新命名的终端");
  expect(textarea?.getAttribute("aria-label")).toBe("重新命名的终端");
  expect(connectCount).toBe(1);
  await act(async () => view.unmount());
  root = undefined;
  expect(disconnect).toHaveBeenCalledTimes(1);
  expect(host.querySelector("textarea")).toBeNull();
});

test("建立连接失败时清理终端并通知调用方", async () => {
  const { host, view } = mountRoot();
  let onError: () => void;
  const failed = new Promise<void>((resolve) => {
    onError = resolve;
  });
  const connect = mock(() => {
    throw new Error("连接失败");
  });
  await act(async () => {
    view.render(
      <IqujiTerminal label="示例终端" connect={connect} onError={onError} />,
    );
  });
  await failed;
  expect(connect).toHaveBeenCalledTimes(1);
  expect(host.querySelector("textarea")).toBeNull();
});

test("终端宿主样式在缺少令牌时使用回退值，并随令牌覆盖切换", async () => {
  await applyStyles();
  const { host } = await mountTerminal();
  const section = host.querySelector<HTMLElement>(".iquji-terminal");
  if (!section) throw new Error("缺少终端宿主样式节点");
  const read = () => {
    const style = getComputedStyle(section);
    return {
      background: style.backgroundColor,
      borderRadius: style.borderRadius,
      borderColor: style.borderColor,
      color: style.color,
      fontFamily: style.fontFamily,
      padding: style.padding,
    };
  };
  expect(read()).toEqual({
    background: "#101216",
    borderRadius: "8px",
    borderColor: "#2f333c",
    color: "#e1e4ea",
    fontFamily: "monospace",
    padding: "8px",
  });

  const scrollable = () =>
    host.querySelector<HTMLElement>(".xterm-scrollable-element");
  const rows = () => host.querySelector<HTMLElement>(".xterm-rows");
  const rendererCss = () =>
    [...host.querySelectorAll("style")]
      .map((style) => style.textContent ?? "")
      .join("\n");
  const background = () => {
    const element = scrollable();
    return element ? getComputedStyle(element).backgroundColor : "";
  };
  const foreground = () => {
    const element = rows();
    return element ? getComputedStyle(element).color : "";
  };
  await waitFor(
    () =>
      background() === "#101216" &&
      foreground() === "#e1e4ea" &&
      rendererCss().includes("#e4515d"),
    "终端应用默认主题",
  );
  expect(rendererCss()).toContain("#5a282f");

  const tokens = document.createElement("style");
  tokens.textContent = `:root {
    --iquji-color-terminal-bg: #010203;
    --iquji-color-terminal-text: #f4f5f6;
    --iquji-color-terminal-border: #aabbcc;
    --iquji-radius-control: 10px;
    --iquji-space-2: 12px;
    --iquji-font-mono: "Fira Code", monospace;
  }`;
  document.head.append(tokens);
  styles.push(tokens);
  const themed = read();
  expect(themed.background).toBe("#010203");
  expect(themed.color).toBe("#f4f5f6");
  expect(themed.borderColor).toBe("#aabbcc");
  expect(themed.borderRadius).toBe("10px");
  expect(themed.padding).toBe("12px");
  expect(themed.fontFamily).toContain("Fira Code");
});

test("终端从宿主令牌构造 xterm 主题，并在主题、密度和系统配色变化时更新", async () => {
  const tokens = document.createElement("style");
  tokens.textContent = `.iquji-terminal__surface {
    --iquji-color-terminal-bg: #112233;
    --iquji-color-terminal-text: #ddeeff;
    --iquji-color-terminal-cursor: #445566;
    --iquji-color-terminal-selection: rgb(1 2 3 / 50%);
  }`;
  document.head.append(tokens);
  styles.push(tokens);

  const { host } = await mountTerminal();
  const surface = host.querySelector<HTMLElement>(".iquji-terminal__surface");
  if (!surface) throw new Error("缺少终端宿主元素");
  const rendererCss = () =>
    [...host.querySelectorAll("style")]
      .map((style) => style.textContent ?? "")
      .join("\n");
  const background = () => {
    const element = host.querySelector<HTMLElement>(
      ".xterm-scrollable-element",
    );
    return element ? getComputedStyle(element).backgroundColor : "";
  };
  const foreground = () => {
    const element = host.querySelector<HTMLElement>(".xterm-rows");
    return element ? getComputedStyle(element).color : "";
  };

  await waitFor(
    () =>
      background() === "#112233" &&
      foreground() === "#ddeeff" &&
      rendererCss().includes("#445566"),
    "应用宿主令牌主题",
  );
  expect(rendererCss()).toContain("#09121b");

  surface.style.setProperty("--iquji-color-terminal-bg", "#223344");
  surface.style.setProperty("--iquji-color-terminal-text", "#f0f1f2");
  surface.style.setProperty("--iquji-color-terminal-cursor", "#556677");
  document.documentElement.dataset.theme = "dark";
  await waitFor(
    () =>
      background() === "#223344" &&
      foreground() === "#f0f1f2" &&
      rendererCss().includes("#556677"),
    "data-theme 变化后更新 xterm 主题",
  );

  surface.style.setProperty("--iquji-color-terminal-bg", "#334455");
  document.documentElement.dataset.density = "compact";
  await waitFor(
    () => background() === "#334455",
    "data-density 变化后更新 xterm 主题",
  );

  surface.style.setProperty("--iquji-color-terminal-bg", "#445566");
  device.prefersColorScheme = "dark";
  window.dispatchEvent(new Event("resize"));
  await waitFor(
    () => background() === "#445566",
    "系统配色变化后更新 xterm 主题",
  );
});

test("终端卸载时移除主题监听", async () => {
  const listeners = new Set<EventListenerOrEventListenerObject>();
  const originalMatchMedia = window.matchMedia;
  const OriginalMutationObserver = globalThis.MutationObserver;
  let disconnects = 0;
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: (
      _type: string,
      listener: EventListenerOrEventListenerObject,
    ) => {
      if (query.startsWith("(prefers-color-scheme")) listeners.add(listener);
    },
    removeEventListener: (
      _type: string,
      listener: EventListenerOrEventListenerObject,
    ) => {
      listeners.delete(listener);
    },
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => true,
  })) as typeof window.matchMedia;
  globalThis.MutationObserver = class extends OriginalMutationObserver {
    override disconnect() {
      disconnects++;
      super.disconnect();
    }
  };
  try {
    const { view } = await mountTerminal();
    expect(listeners.size).toBe(1);
    await act(async () => view.unmount());
    root = undefined;
    expect(listeners.size).toBe(0);
    expect(disconnects).toBe(1);
  } finally {
    window.matchMedia = originalMatchMedia;
    globalThis.MutationObserver = OriginalMutationObserver;
  }
});

test("局部作用域切换品牌时同步颜色，无需改变文档主题", async () => {
  const { host } = await mountTerminal();
  const style = document.createElement("style");
  style.textContent =
    '[data-brand="sample"] .iquji-terminal__surface { --iquji-color-terminal-bg: #121314; }';
  document.head.append(style);
  styles.push(style);
  host.dataset.brand = "sample";
  await waitFor(() => {
    const node = host.querySelector<HTMLElement>(".xterm-scrollable-element");
    return node && getComputedStyle(node).backgroundColor === "#121314";
  }, "局部品牌颜色");
});
