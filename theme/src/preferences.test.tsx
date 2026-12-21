import { afterEach, beforeEach, expect, test } from "bun:test";
import { runInNewContext } from "node:vm";
import { act } from "react";
import { renderToString } from "react-dom/server";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import {
  createIqujiThemePrepaintScript,
  IqujiThemeProvider,
  IqujiThemeScope,
  useIqujiTheme,
} from "./index.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const device = (
  window as unknown as {
    happyDOM: { settings: { device: { prefersColorScheme: string } } };
  }
).happyDOM.settings.device;
const roots: Root[] = [];
let originalScheme: string;
let originalStorage: PropertyDescriptor | undefined;
let attributes: Array<[string, string | null]>;

beforeEach(() => {
  originalScheme = device.prefersColorScheme;
  device.prefersColorScheme = "light";
  originalStorage = Object.getOwnPropertyDescriptor(window, "localStorage");
  attributes = ["data-theme", "data-density", "data-preset", "style"].map(
    (name) => [name, document.documentElement.getAttribute(name)],
  );
  for (const [name] of attributes)
    document.documentElement.removeAttribute(name);
});

async function unmount() {
  await act(async () => {
    for (const root of roots.splice(0)) root.unmount();
  });
}

afterEach(async () => {
  await unmount();
  if (originalStorage)
    Object.defineProperty(window, "localStorage", originalStorage);
  else Reflect.deleteProperty(window, "localStorage");
  device.prefersColorScheme = originalScheme;
  for (const [name, value] of attributes) {
    if (value === null) document.documentElement.removeAttribute(name);
    else document.documentElement.setAttribute(name, value);
  }
  document.body.replaceChildren();
});

function Preference() {
  const { mode, resolvedTheme, density, setDensity, setMode } = useIqujiTheme();
  return (
    <>
      <output>{`${mode}/${resolvedTheme}/${density}`}</output>
      <button onClick={() => setMode("dark")} type="button">
        dark
      </button>
      <button onClick={() => setMode("light")} type="button">
        light
      </button>
      <button onClick={() => setDensity("spacious")} type="button">
        spacious
      </button>
      <button onClick={() => setDensity("standard")} type="button">
        standard
      </button>
    </>
  );
}

async function mount(
  options: { storageKey?: string; densityStorageKey?: string } = {},
) {
  const element = document.createElement("div");
  document.body.append(element);
  const root = createRoot(element);
  roots.push(root);
  await act(async () => {
    root.render(
      <IqujiThemeProvider density="compact" {...options}>
        <Preference />
      </IqujiThemeProvider>,
    );
  });
  return element;
}

async function choose(element: HTMLElement, index: number) {
  const button = element.querySelectorAll("button")[index];
  if (!button) throw new Error("缺少主题操作");
  await act(async () => {
    button.click();
  });
}

test("无存储键时只保留当前实例状态且重挂载重置", async () => {
  let accesses = 0;
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get() {
      accesses++;
      throw new Error("不应读取存储");
    },
  });
  const element = await mount();
  expect(element.querySelector("output")?.textContent).toBe(
    "system/light/compact",
  );
  await choose(element, 0);
  expect(element.querySelector("output")?.textContent).toBe(
    "dark/dark/compact",
  );
  expect(document.documentElement.dataset.theme).toBe("dark");
  await unmount();
  expect((await mount()).querySelector("output")?.textContent).toBe(
    "system/light/compact",
  );
  expect(accesses).toBe(0);
});

test("持久化只使用应用明确注入的存储键", async () => {
  const values = new Map([
    ["consumer.theme", "dark"],
    ["other.theme", "light"],
  ]);
  const reads: string[] = [];
  const writes: Array<[string, string]> = [];
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get: () => ({
      getItem(key: string) {
        reads.push(key);
        return values.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        writes.push([key, value]);
        values.set(key, value);
      },
    }),
  });
  const element = await mount({ storageKey: "consumer.theme" });
  expect(element.querySelector("output")?.textContent).toBe(
    "dark/dark/compact",
  );
  await choose(element, 1);
  expect(reads).toEqual(["consumer.theme"]);
  expect(writes).toEqual([["consumer.theme", "light"]]);
  expect(values.get("other.theme")).toBe("light");
  expect(document.documentElement.style.colorScheme).toBe("light");
});

test("存储拒绝时仍能切换主题", async () => {
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get() {
      throw new Error("storage disabled");
    },
  });
  const element = await mount({ storageKey: "consumer.theme" });
  await choose(element, 0);
  expect(element.querySelector("output")?.textContent).toBe(
    "dark/dark/compact",
  );
});

test("系统主题变化同步DOM，明确选择后不再跟随系统", async () => {
  const element = await mount();
  await act(async () => {
    device.prefersColorScheme = "dark";
    window.dispatchEvent(new Event("resize"));
  });
  expect(element.querySelector("output")?.textContent).toBe(
    "system/dark/compact",
  );
  await choose(element, 1);
  await act(async () => {
    device.prefersColorScheme = "light";
    window.dispatchEvent(new Event("resize"));
    device.prefersColorScheme = "dark";
    window.dispatchEvent(new Event("resize"));
  });
  expect(element.querySelector("output")?.textContent).toBe(
    "light/light/compact",
  );
  expect(document.documentElement.dataset.density).toBe("compact");
});

test("密度支持标准、紧凑和宽松，可使用应用自有键持久化", async () => {
  const values = new Map([["consumer.density", "spacious"]]);
  const writes: Array<[string, string]> = [];
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem(key: string) {
        return values.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        writes.push([key, value]);
        values.set(key, value);
      },
    },
  });
  const element = await mount({ densityStorageKey: "consumer.density" });
  expect(element.querySelector("output")?.textContent).toBe(
    "system/light/spacious",
  );
  expect(document.documentElement.dataset.density).toBe("spacious");
  await choose(element, 3);
  expect(element.querySelector("output")?.textContent).toBe(
    "system/light/standard",
  );
  expect(document.documentElement.dataset.density).toBe("standard");
  expect(writes).toEqual([["consumer.density", "standard"]]);
});

test("首帧脚本无存储键不读存储，受限存储时按系统降级", () => {
  device.prefersColorScheme = "dark";
  let reads = 0;
  const context = {
    document,
    matchMedia: window.matchMedia.bind(window),
    get localStorage() {
      reads++;
      throw new Error("storage disabled");
    },
  };
  runInNewContext(
    createIqujiThemePrepaintScript({ density: "compact" }),
    context,
  );
  expect(reads).toBe(0);
  expect(document.documentElement.dataset.theme).toBe("dark");
  runInNewContext(
    createIqujiThemePrepaintScript({
      storageKey: "consumer.theme",
      density: "compact",
    }),
    context,
  );
  expect(reads).toBe(1);
  expect(document.documentElement.dataset.theme).toBe("dark");
});

test("父组件更新密度时同步使用者和根元素", async () => {
  const element = await mount();
  await act(async () => {
    roots[0]?.render(
      <IqujiThemeProvider density="spacious">
        <Preference />
      </IqujiThemeProvider>,
    );
  });
  expect(element.querySelector("output")?.textContent).toBe(
    "system/light/spacious",
  );
  expect(document.documentElement.dataset.density).toBe("spacious");
});

test("local preferences stay within their scope", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  function Appearance() {
    const { setAppearance } = useIqujiTheme();
    return (
      <button onClick={() => setAppearance("flat")} type="button">
        Flat
      </button>
    );
  }
  await act(async () => {
    root.render(
      <>
        <IqujiThemeScope defaultMode="light" appearance="frosted">
          <Preference />
          <Appearance />
        </IqujiThemeScope>
        <IqujiThemeScope defaultMode="dark">
          <Preference />
        </IqujiThemeScope>
      </>,
    );
  });
  const [first, second] = host.querySelectorAll<HTMLDivElement>(
    "[data-iquji-theme-scope]",
  );
  expect(first?.dataset.theme).toBe("light");
  expect(first?.dataset.appearance).toBe("frosted");
  expect(second?.dataset.theme).toBe("dark");
  await choose(host, 0);
  await choose(host, 2);
  await choose(host, 4);
  expect(first?.dataset.theme).toBe("dark");
  expect(first?.dataset.density).toBe("spacious");
  expect(first?.dataset.appearance).toBe("flat");
  expect(second?.dataset.density).toBe("standard");
  expect(second?.dataset.appearance).toBeUndefined();
  expect(document.documentElement.dataset.theme).toBeUndefined();
  expect(document.documentElement.dataset.density).toBeUndefined();
});

test("系统深色和本地偏好只在水合后应用，首帧结构与服务端一致", async () => {
  const element = document.createElement("div");
  document.body.append(element);
  const tree = (
    <IqujiThemeProvider storageKey="mode">
      <Preference />
      <IqujiThemeScope>
        <Preference />
      </IqujiThemeScope>
    </IqujiThemeProvider>
  );
  element.innerHTML = renderToString(tree);
  expect(
    element
      .querySelector("[data-iquji-theme-scope]")
      ?.getAttribute("data-theme"),
  ).toBe("light");
  device.prefersColorScheme = "dark";
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: { getItem: () => "dark" },
  });
  const errors: unknown[] = [];
  await act(async () => {
    roots.push(
      hydrateRoot(element, tree, {
        onRecoverableError: (error) => errors.push(error),
      }),
    );
  });
  expect(errors).toHaveLength(0);
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(
    element
      .querySelector("[data-iquji-theme-scope]")
      ?.getAttribute("data-theme"),
  ).toBe("dark");
  expect(
    Array.from(element.querySelectorAll("output"), (node) => node.textContent),
  ).toEqual(["dark/dark/standard", "system/dark/standard"]);
});

test("全局风格切换同步继承的局部作用域并保留独立覆盖", async () => {
  const element = document.createElement("div");
  document.body.append(element);
  const root = createRoot(element);
  roots.push(root);
  const saved = new Map([["consumer.preset", "linear"]]);
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => saved.get(key),
      setItem: (key: string, value: string) => saved.set(key, value),
    },
  });
  function Select() {
    const { preset, setPreset } = useIqujiTheme();
    return (
      <button type="button" onClick={() => setPreset("aurora")}>
        {preset}
      </button>
    );
  }
  await act(async () => {
    root.render(
      <IqujiThemeProvider presetStorageKey="consumer.preset">
        <Select />
        <IqujiThemeScope>
          <Select />
        </IqujiThemeScope>
        <IqujiThemeScope preset="swiss">
          <Select />
        </IqujiThemeScope>
      </IqujiThemeProvider>,
    );
  });
  const styles = () =>
    Array.from(element.querySelectorAll("button"), (it) => it.textContent);
  expect(styles()).toEqual(["linear", "linear", "swiss"]);
  await choose(element, 0);
  expect(document.documentElement.dataset.preset).toBe("aurora");
  expect(saved.get("consumer.preset")).toBe("aurora");
  expect(styles()).toEqual(["aurora", "aurora", "swiss"]);
  await choose(element, 2);
  expect(styles()).toEqual(["aurora", "aurora", "aurora"]);
  await unmount();
  expect(document.documentElement.dataset.preset).toBeUndefined();
});
