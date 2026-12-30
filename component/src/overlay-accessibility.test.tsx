import { afterEach, expect, test } from "bun:test";
import { act, createRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { IqujiDrawer } from "./overlays/drawer.js";
import { IqujiSelect } from "./forms/forms.js";
import { IqujiActionTooltipProvider } from "./internal/action-tooltip.js";
import { IqujiOverlayProvider } from "./internal/overlay/overlay-layer.js";
import { IqujiOverlayScopeProvider } from "./internal/overlay/overlay-scope.js";
import { IqujiDialog } from "./overlays/overlays.js";
import { IqujiTooltip } from "./overlays/tooltip.js";
import { IqujiIconButton } from "./actions/buttons.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root | undefined;
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 40));
afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.replaceChildren();
  document.body.style.overflow = "";
});
function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error("测试缺少浮层控件");
  return value;
}
async function click(element: HTMLElement) {
  await act(async () => {
    element.focus();
    element.click();
    await tick();
  });
}
function button(label: string) {
  return required(
    Array.from(document.querySelectorAll<HTMLButtonElement>("button")).find(
      (element) =>
        element.textContent === label ||
        element.getAttribute("aria-label") === label,
    ),
  );
}
async function escape() {
  await act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        code: "Escape",
        bubbles: true,
        cancelable: true,
      }),
    );
    await tick();
  });
}

test("显式提示沿用说明关系，Escape 只收起提示并保留按钮焦点", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () => {
    root?.render(
      <>
        <span id="help">当前文档</span>
        <IqujiTooltip content="重载最新版本">
          <IqujiIconButton
            aria-describedby="help"
            label="重载"
            icon={<span />}
          />
        </IqujiTooltip>
      </>,
    );
  });
  const trigger = button("重载");
  const [help, tip] = required(trigger.getAttribute("aria-describedby")).split(
    " ",
  );
  expect(help).toBe("help");
  expect(trigger.hasAttribute("title")).toBe(false);
  await act(async () => trigger.focus());
  const popup = required(document.getElementById(required(tip)));
  expect(popup.textContent).toBe("重载最新版本");
  expect(host.contains(popup)).toBe(false);
  await escape();
  expect(popup.isConnected).toBe(false);
  expect(document.activeElement).toBe(trigger);
  expect(document.getElementById(required(tip))?.textContent).toBe(
    "重载最新版本",
  );
});

test.each([
  false,
  true,
])("显式与自动提示保留最近主题，指定宿主优先（指定宿主 %s）", async (specified) => {
  const outer = document.body.appendChild(document.createElement("div"));
  const inner = outer.appendChild(document.createElement("div"));
  const target = document.body.appendChild(document.createElement("div"));
  outer.dataset.iqujiThemeScope = "";
  inner.dataset.iqujiThemeScope = "";
  const ref = createRef<HTMLButtonElement>();
  const controls = (
    <IqujiActionTooltipProvider>
      <IqujiTooltip content="重新载入文档">
        <button type="button">刷新</button>
      </IqujiTooltip>
      <IqujiIconButton icon={<span />} label="复制" ref={ref} />
    </IqujiActionTooltipProvider>
  );
  root = createRoot(inner.appendChild(document.createElement("div")));
  await act(async () => {
    root?.render(
      specified ? (
        <IqujiOverlayScopeProvider container={target}>
          {controls}
        </IqujiOverlayScopeProvider>
      ) : (
        controls
      ),
    );
  });
  expect(ref.current).toBe(button("复制"));
  for (const [name, text] of [
    ["刷新", "重新载入文档"],
    ["复制", "复制"],
  ] as const) {
    await act(async () => button(name).focus());
    const popup = required(
      (specified ? target : inner).querySelector<HTMLElement>(
        ".iquji-action-tip",
      ),
    );
    expect(popup.hidden).toBe(false);
    expect(popup.textContent).toBe(text);
    await escape();
    expect(popup.isConnected).toBe(false);
  }
});

test.each([
  undefined,
  "help",
])("提示与按钮同名时不重复描述，保留原有说明 %s", async (description) => {
  root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => {
    root?.render(
      <>
        <span id="help">返回工作区</span>
        <IqujiTooltip content="首页">
          <button
            type="button"
            aria-label="首页"
            aria-describedby={description}
          />
        </IqujiTooltip>
      </>,
    );
  });
  const trigger = button("首页");
  expect(trigger.getAttribute("aria-describedby")).toBe(description ?? null);
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
  await act(async () => trigger.focus());
  expect(document.querySelector(".iquji-action-tip")?.textContent).toBe("首页");
  expect(trigger.getAttribute("aria-describedby")).toBe(description ?? null);
  await escape();
  expect(document.querySelector('[role="tooltip"]')).toBeNull();
});

test.each([
  "dialog",
  "drawer",
] as const)("%s 没有可见标题时仍可关闭", async (kind) => {
  const Surface = kind === "dialog" ? IqujiDialog : IqujiDrawer;
  let opened = true;
  root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => {
    root?.render(
      <Surface
        open
        aria-label="预览"
        closeLabel="关闭预览"
        onOpenChange={(next) => {
          opened = next;
        }}
      >
        文档
      </Surface>,
    );
  });
  expect(
    document.querySelector('[role="dialog"]')?.getAttribute("aria-label"),
  ).toBe("预览");
  await click(button("关闭预览"));
  expect(opened).toBe(false);
});

test.each([
  "dialog",
  "drawer",
] as const)("%s 子菜单在首次打开和重开时均可被辅助技术读取", async (kind) => {
  const Surface = kind === "drawer" ? IqujiDrawer : IqujiDialog;
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          打开
        </button>
        <Surface
          open={open}
          onOpenChange={setOpen}
          title="表单"
          closeLabel="关闭"
        >
          <IqujiSelect
            aria-label="选择"
            options={[
              { value: "one", label: "选项一" },
              { value: "two", label: "选项二" },
            ]}
          />
        </Surface>
      </>
    );
  }
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => {
    root?.render(
      <IqujiOverlayProvider>
        <Example />
      </IqujiOverlayProvider>,
    );
    await tick();
  });
  for (let pass = 0; pass < 2; pass++) {
    await click(button("打开"));
    const select = required(
      document.querySelector<HTMLElement>('[role="combobox"]'),
    );
    await click(select);
    const option = required(
      document.querySelector<HTMLElement>('[role="option"]'),
    );
    expect(option.closest('[aria-hidden="true"], [inert]')).toBeNull();
    expect(button("打开").closest('[aria-hidden="true"]')).not.toBeNull();
    await escape();
    expect(
      document.querySelector('[data-iquji-overlay="select"][data-open]'),
    ).toBeNull();
    expect(document.activeElement).toBe(select);
    expect(document.querySelector('[role="dialog"][data-open]')).not.toBeNull();
    await escape();
    expect(document.activeElement).toBe(button("打开"));
  }
});

test("抽屉内次级对话框的子菜单归属顶层且关闭后恢复父层", async () => {
  function Example() {
    const [open, setOpen] = useState(false);
    return (
      <IqujiDrawer open title="主表单" closeLabel="关闭主表单">
        <button type="button" onClick={() => setOpen(true)}>
          补充资料
        </button>
        <IqujiDialog
          open={open}
          onOpenChange={setOpen}
          title="补充资料"
          closeLabel="关闭资料"
        >
          <IqujiSelect
            aria-label="资料类型"
            options={[{ value: "one", label: "文本" }]}
          />
        </IqujiDialog>
      </IqujiDrawer>
    );
  }
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => {
    root?.render(
      <IqujiOverlayProvider>
        <Example />
      </IqujiOverlayProvider>,
    );
    await tick();
  });
  await click(button("补充资料"));
  await click(
    required(document.querySelector<HTMLElement>('[role="combobox"]')),
  );
  expect(
    required(document.querySelector('[role="option"]')).closest(
      '[aria-hidden="true"], [inert]',
    ),
  ).toBeNull();
  await escape();
  await escape();
  expect(document.activeElement).toBe(button("补充资料"));
  expect(
    button("补充资料").closest('[aria-hidden="true"], [inert]'),
  ).toBeNull();
});
