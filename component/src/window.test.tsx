import { afterEach, describe, expect, test } from "bun:test";
import { IqujiIcon } from "@iquji-community/web-icons";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { IqujiAccountPopover, IqujiAccountCard } from "./patterns/account.js";
import { IqujiNavigationRail } from "./navigation/rail.js";
import { IqujiWorkbenchShell } from "./workbench.js";
import { IqujiDocumentTabs } from "./workbench.js";
import { IqujiWindowTitleBar } from "./window.js";
import { IqujiIconButton } from "./actions/buttons.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const roots: Root[] = [];
const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 30));

afterEach(async () => {
  await act(async () => {
    for (const root of roots.splice(0)) root.unmount();
  });
  document.body.replaceChildren();
});

async function mount(content: ReactNode) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  await act(async () => {
    root.render(content);
    await tick();
  });
}

function required<T>(value: T | null | undefined): T {
  if (value == null) throw new Error("测试中缺少目标元素");
  return value;
}

async function press(element: HTMLElement, key: string) {
  await act(async () => {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key,
      }),
    );
    await tick();
  });
}

describe("桌面壳正式行为", () => {
  test("标题栏图标在聚焦后显示同名提示，并保留菜单属性", async () => {
    await mount(
      <IqujiWindowTitleBar
        actions={
          <IqujiIconButton
            aria-haspopup="menu"
            label="更多"
            icon={<IqujiIcon decorative name="more" />}
            variant="ghost"
          />
        }
        leading={
          <IqujiIconButton
            icon={<IqujiIcon decorative name="home" />}
            label="主页"
          />
        }
      />,
    );
    const trigger = required(
      document.querySelector<HTMLButtonElement>('[aria-label="更多"]'),
    );
    expect(
      document.querySelectorAll("[data-iquji-titlebar-icon]"),
    ).toHaveLength(2);
    expect(trigger.hasAttribute("title")).toBe(false);
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    await act(async () => {
      trigger.focus();
      await tick();
    });
    expect(document.querySelector('[role="tooltip"]')?.textContent).toBe(
      "更多",
    );
    expect(trigger.hasAttribute("data-popup-open")).toBe(false);
    await press(trigger, "Escape");
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  test("渲染动态标题栏、标签条、图标栏与内容区", () => {
    const markup = renderToStaticMarkup(
      <IqujiWorkbenchShell
        rail={
          <IqujiNavigationRail
            footer={<span>Account</span>}
            items={[
              {
                active: true,
                href: "#home",
                icon: <IqujiIcon decorative name="home" />,
                id: "home",
                label: "Home",
                tooltip: "Go to workspace home",
              },
              {
                disabled: true,
                icon: <IqujiIcon decorative name="more" />,
                id: "more",
                label: "More",
              },
            ]}
            label="Workspace"
          />
        }
        contentId="workspace"
        skipLinkLabel="Skip to content"
        titleBar={
          <IqujiWindowTitleBar
            actions={<span>Titlebar actions</span>}
            data-tauri-drag-region=""
            dragRegion
            leading={<span>Titlebar leading</span>}
            windowControls={<span>Caller controls</span>}
            windowControlsSpace={78}
          >
            <IqujiDocumentTabs
              activeId="one"
              addLabel="New tab"
              closeLabel={(tab) => `Close ${tab.id}`}
              label="Open tabs"
              onActiveChange={() => undefined}
              onAdd={() => undefined}
              onClose={() => undefined}
              tabs={[
                { id: "one", label: "First" },
                { dirty: true, id: "two", label: "Second" },
              ]}
            />
          </IqujiWindowTitleBar>
        }
      >
        <span>Workspace content</span>
      </IqujiWorkbenchShell>,
    );

    expect(markup).toContain('href="#workspace"');
    expect(markup).toContain('id="workspace"');
    expect(markup).toContain('data-iquji-drag-region="true"');
    expect(markup).toContain('data-tauri-drag-region=""');
    expect(markup).toContain("padding-inline-start:78px");
    expect(markup).toContain('role="tablist"');
    expect(markup).toContain('aria-label="Open tabs"');
    expect(markup).toContain('aria-selected="true"');
    expect(markup).toContain('aria-label="Close one"');
    expect(markup).not.toContain('aria-label="Close two"');
    expect(markup).toContain('aria-label="New tab"');
    expect(markup).toContain('aria-label="Workspace"');
    expect(markup).toContain('aria-current="page"');
    expect(markup).toContain('role="tooltip"');
    expect(markup).toContain("Go to workspace home");
    expect(markup.match(/aria-describedby=/g)).toHaveLength(1);
    expect(markup).toContain('aria-label="More"');
    expect(markup).toContain("Workspace content");
  });

  test("账户卡提供用量进度、快捷键与禁用/危险操作", () => {
    const markup = renderToStaticMarkup(
      <IqujiAccountCard
        avatarLabel="P"
        avatarTone="success"
        badge="Owner"
        name="Preview user"
        secondary="Standard plan"
        sections={[
          {
            items: [
              {
                icon: <IqujiIcon decorative name="settings" />,
                key: "settings",
                keyshortcuts: "Meta+,",
                label: "Settings",
                shortcut: "⌘,",
              },
              { disabled: true, key: "blocked", label: "Unavailable" },
            ],
            key: "main",
          },
          {
            items: [
              {
                key: "logout",
                label: "Sign out",
                tone: "danger",
                trailing: <span>›</span>,
              },
            ],
            key: "danger",
          },
        ]}
        usage={{
          label: "Usage",
          tone: "success",
          value: 43,
          valueText: "43% remaining",
        }}
      />,
    );

    expect(markup).toContain('role="progressbar"');
    expect(markup).toContain('aria-valuenow="43"');
    expect(markup).toContain('aria-keyshortcuts="Meta+,"');
    expect(markup).toContain("43% remaining");
    expect(markup).toContain('data-tone="danger"');
    expect(markup).toContain("disabled");
    expect(markup).toContain("Sign out");
  });

  test("账户入口默认触发器保留可访问名称", () => {
    const markup = renderToStaticMarkup(
      <IqujiAccountPopover
        card={{ name: "Preview user", sections: [] }}
        triggerLabel="Account menu"
      />,
    );
    expect(markup).toContain('aria-label="Account menu"');
  });
});
