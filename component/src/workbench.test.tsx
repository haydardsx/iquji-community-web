import { afterEach, expect, spyOn, test } from "bun:test";
import { act, type ReactNode, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import {
  IqujiDocumentTabs,
  IqujiSplitView,
  type IqujiSplitViewGeometry,
  IqujiWorkbench,
  type IqujiWorkbenchState,
  type IqujiWorkbenchSecondary,
} from "./workbench.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let root: Root;
const cleanups: Array<() => void> = [];
afterEach(async () => {
  await act(async () => root?.unmount());
  document.body.replaceChildren();
  for (const cleanup of cleanups.splice(0)) cleanup();
});

async function mount(content: ReactNode) {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root.render(content));
}

function get(selector: string) {
  const target = document.querySelector<HTMLElement>(selector);
  if (!target) throw new Error(`Missing ${selector}`);
  return target;
}

function button(label: string) {
  return get(`button[aria-label="${label}"]`);
}

async function press(target: HTMLElement, key: string, isComposing = false) {
  await act(async () => {
    target.focus();
    target.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key,
        isComposing,
      }),
    );
  });
}

function mockWidth(initial: number) {
  let width = initial;
  const original = globalThis.ResizeObserver;
  let resize: ResizeObserverCallback;
  let stopped = false;
  class Observer {
    constructor(callback: ResizeObserverCallback) {
      resize = callback;
    }
    observe() {}
    disconnect() {
      stopped = true;
    }
    unobserve() {}
  }
  globalThis.ResizeObserver = Observer;
  const rectangles = spyOn(
    HTMLElement.prototype,
    "getBoundingClientRect",
  ).mockImplementation(() => new DOMRect(0, 0, width, 360));
  cleanups.push(() => {
    globalThis.ResizeObserver = original;
    rectangles.mockRestore();
  });
  return {
    stopped: () => stopped,
    async set(next: number) {
      width = next;
      await act(async () =>
        resize(
          [
            {
              contentRect: new DOMRect(0, 0, next, 360),
            } as ResizeObserverEntry,
          ],
          {} as ResizeObserver,
        ),
      );
    },
  };
}

test("工作台只渲染一种辅助内容，缺少辅助栏时回到主区", () => {
  // @ts-expect-error The document variant cannot also render ordinary content.
  const invalid: IqujiWorkbenchSecondary = {
    kind: "documents",
    tabs: [{ id: "one", label: "One", content: "Only once" }],
    content: "Only once",
  };
  const markup = renderToStaticMarkup(
    <IqujiWorkbench labels={{}} primary="Main" secondary={invalid} />,
  );
  expect(markup.match(/Only once/gu)).toHaveLength(1);
  expect(markup).toContain('data-height-mode="container"');
  const primary = renderToStaticMarkup(
    <IqujiWorkbench
      labels={{}}
      defaultValue={{ view: "focus-secondary" }}
      primary="Main"
      heightMode="viewport"
    />,
  );
  expect(primary).toContain('data-view="primary"');
  expect(primary).toContain('data-height-mode="viewport"');
  expect(primary).not.toContain('role="separator"');
});

test("940px 时回调、布局和分隔条共用尺寸，容器变化不覆盖用户偏好", async () => {
  const container = mockWidth(940);
  const layouts: IqujiSplitViewGeometry[] = [];
  const changes: IqujiWorkbenchState[] = [];
  await mount(
    <IqujiSplitView
      labels={{}}
      navigation="Left"
      primary="Main"
      secondary="Right"
      onLayoutChange={(g) => layouts.push(g)}
      onChange={(s) => changes.push(s)}
    />,
  );
  expect(layouts).toEqual([
    { navigationWidth: 180, primaryWidth: 480, secondaryWidth: 280 },
  ]);
  const left = get('[data-side="navigation"]');
  await press(left, "Home");
  expect(changes.at(-1)?.navigationWidth).toBe(180);
  expect(left.getAttribute("aria-valuenow")).toBe("180");
  expect(left.getAttribute("aria-valuemax")).toBe("180");
  expect(get(".iquji-split-view__panes").style.gridTemplateColumns).toContain(
    "180px",
  );
  await container.set(1280);
  await press(left, "End");
  expect(layouts.at(-1)).toEqual({
    navigationWidth: 380,
    primaryWidth: 480,
    secondaryWidth: 420,
  });
  await press(left, "ArrowLeft");
  expect(changes.at(-1)?.navigationWidth).toBe(370);
  await act(async () => {
    left.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  });
  expect(changes.at(-1)?.navigationWidth).toBe(240);
  const right = get('[data-side="secondary"]');
  await press(right, "ArrowRight");
  expect(changes.at(-1)?.secondaryWidth).toBe(410);
  await press(right, "ArrowLeft", true);
  expect(changes.at(-1)?.secondaryWidth).toBe(410);
  await container.set(900);
  expect(layouts.at(-1)).toEqual({
    navigationWidth: 240,
    primaryWidth: 660,
    secondaryWidth: 0,
  });
  await container.set(458);
  expect(layouts.at(-1)).toEqual({
    navigationWidth: 0,
    primaryWidth: 458,
    secondaryWidth: 0,
  });
  await container.set(300);
  expect(layouts.at(-1)?.primaryWidth).toBe(300);
  await container.set(1280);
  expect(layouts.at(-1)).toEqual({
    navigationWidth: 240,
    primaryWidth: 630,
    secondaryWidth: 410,
  });
  const count = layouts.length;
  await container.set(1280);
  expect(layouts).toHaveLength(count);
  expect(changes).toHaveLength(5);
  await act(async () => root.render(null));
  expect(container.stopped()).toBe(true);
});

test("窄容器通过按钮临时展开，恢复宽度后可继续编辑原草稿", async () => {
  const container = mockWidth(300);
  const changes: IqujiWorkbenchState[] = [];
  await mount(
    <IqujiWorkbench
      labels={{}}
      navigation="Contents"
      primary="Review"
      secondary={{ kind: "content", content: <input aria-label="Draft" /> }}
      onChange={(s) => changes.push(s)}
    />,
  );
  const pane = get('[data-pane="secondary"]');
  const draft = get("input") as HTMLInputElement;
  const toggle = button("Secondary pane");
  expect(pane.hidden).toBe(true);
  expect(pane.hasAttribute("inert")).toBe(true);
  await act(async () => toggle.click());
  expect(pane.hidden).toBe(false);
  expect(get('[data-pane="primary"]').hidden).toBe(true);
  draft.value = "Retain this";
  draft.focus();
  await act(async () => toggle.click());
  expect(document.activeElement).toBe(toggle);
  expect(get('[data-pane="primary"]').hidden).toBe(false);
  await act(async () => button("Navigation").click());
  expect(get('[data-pane="navigation"]').hidden).toBe(false);
  await container.set(1240);
  expect(get('[data-pane="primary"]').hidden).toBe(false);
  expect(pane.hidden).toBe(false);
  expect(get("input")).toBe(draft);
  expect(draft.value).toBe("Retain this");
  expect(changes).toHaveLength(0);
  draft.focus();
  await container.set(458);
  expect(document.activeElement).toBe(toggle);
});

test("受控视图支持聚焦、恢复、折叠与选择卸载大型面板", async () => {
  mockWidth(1280);
  function Controlled() {
    const [state, update] = useState<IqujiWorkbenchState>({
      view: "split",
      navigationCollapsed: false,
      navigationWidth: 220,
      secondaryWidth: 360,
    });
    return (
      <IqujiSplitView
        labels={{}}
        value={state}
        onChange={update}
        primary="Main"
        secondary={<input />}
        navigation="Sections"
        unmountOnHide
      />
    );
  }
  await mount(<Controlled />);
  await act(async () => button("Focus secondary pane").click());
  expect(get('[data-pane="primary"]').hidden).toBe(true);
  expect(get('[data-pane="navigation"]').hidden).toBe(true);
  expect(get('[data-pane="secondary"]').hidden).toBe(false);
  await act(async () => button("Restore layout").click());
  await act(async () => button("Focus main pane").click());
  expect(document.querySelector("input")).toBeNull();
  await act(async () => button("Restore layout").click());
  expect(get("input")).toBeTruthy();
  await act(async () => button("Secondary pane").click());
  expect(document.querySelector("input")).toBeNull();
  expect(document.activeElement).toBe(button("Secondary pane"));
  await act(async () => button("Navigation").click());
  expect(get('[data-pane="navigation"]').hidden).toBe(true);
});

test("触控拖动以实际宽度起算，指针取消和失去捕获后停止更新", async () => {
  mockWidth(1280);
  await mount(<IqujiSplitView labels={{}} navigation="Left" primary="Main" />);
  const divider = get('[role="separator"]');
  divider.setPointerCapture = () => {};
  const pointer = async (type: string, x: number) => {
    await act(async () => {
      divider.dispatchEvent(
        new PointerEvent(type, {
          pointerId: 2,
          button: 0,
          clientX: x,
          bubbles: true,
        }),
      );
    });
  };
  for (const stop of ["pointercancel", "lostpointercapture", "pointerup"]) {
    await pointer("pointerdown", 250);
    await pointer("pointermove", 300);
    expect(divider.getAttribute("aria-valuenow")).toBe("290");
    await pointer(stop, 300);
    await pointer("pointermove", 370);
    expect(divider.getAttribute("aria-valuenow")).toBe("290");
    await press(divider, "ArrowLeft");
    await act(async () => {
      divider.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    });
  }
});

test("文档页签跳过禁用项、保留草稿、关联面板，删除后恢复邻近焦点", async () => {
  const closed: string[] = [];
  let added = 0;
  function Tabs() {
    const [tabs, setTabs] = useState([
      { id: "x", label: "Blocked", disabled: true, content: "Disabled" },
      { id: "a", label: "A", content: <input /> },
      { id: "b", label: "B", content: "Body B" },
      { id: "c", label: "C", content: "Body C" },
    ]);
    return (
      <IqujiDocumentTabs
        label="Documents"
        tabs={tabs}
        defaultActiveId="x"
        onClose={(id) => {
          closed.push(id);
          setTabs(tabs.filter((tab) => tab.id !== id));
        }}
        onAdd={() => {
          added++;
        }}
      />
    );
  }
  await mount(<Tabs />);
  const disabled = get('[role="tab"]:disabled');
  expect(disabled.getAttribute("aria-selected")).toBe("false");
  expect(disabled.parentElement?.querySelectorAll("button")).toHaveLength(1);
  await press(disabled, "Delete");
  expect(closed).toHaveLength(0);
  const selected = () => get('[role="tab"][aria-selected="true"]');
  expect(selected().textContent).toBe("A");
  const panel = document.getElementById(
    selected().getAttribute("aria-controls") ?? "",
  );
  expect(panel?.getAttribute("aria-labelledby")).toBe(selected().id);
  const draft = get("input") as HTMLInputElement;
  draft.value = "draft";
  await press(selected(), "ArrowLeft");
  expect(selected().textContent).toBe("C");
  expect(panel?.hidden).toBe(true);
  await press(selected(), "Home");
  expect(get("input")).toBe(draft);
  await press(selected(), "ArrowRight");
  expect(selected().textContent).toBe("B");
  await press(selected(), "Delete", true);
  expect(closed).toHaveLength(0);
  await press(selected(), "Delete");
  expect(selected().textContent).toBe("C");
  expect(document.activeElement).toBe(selected());
  await act(async () => button("Close C").click());
  expect(document.activeElement).toBe(selected());
  expect(selected().textContent).toBe("A");
  await press(selected(), "Delete");
  expect(closed).toEqual(["b", "c", "a"]);
  expect(document.activeElement).toBe(button("New document"));
  await act(async () => button("New document").click());
  expect(added).toBe(1);
});
