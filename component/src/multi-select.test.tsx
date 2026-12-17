import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { IqujiMultiSelect } from "./forms/multi-select.js";

const options = [
  { value: "alpha", label: "甲" },
  { value: "beta", label: "乙" },
  { value: "gamma", label: "丙", disabled: true },
];

test("多选显示应用传入的标签、已选值与占位文案", () => {
  const markup = renderToStaticMarkup(
    <IqujiMultiSelect
      clearLabel="清空"
      label="服务器"
      onChange={() => {}}
      options={options}
      placeholder="请选择服务器"
      value={["alpha"]}
    />,
  );
  const document = new DOMParser().parseFromString(markup, "text/html");
  expect(document.body.textContent).toContain("服务器");
  expect(document.body.textContent).toContain("甲");
  expect(document.querySelector("select")).toBeNull();
  expect(document.querySelector("[aria-haspopup='listbox']")).not.toBeNull();
});

test("多选在没有选中项时显示占位文案", () => {
  const markup = renderToStaticMarkup(
    <IqujiMultiSelect
      label="服务器"
      onChange={() => {}}
      options={options}
      placeholder="请选择服务器"
      value={[]}
    />,
  );
  const document = new DOMParser().parseFromString(markup, "text/html");
  expect(document.body.textContent).toContain("请选择服务器");
});

test("禁用多选使用正式禁用语义", () => {
  const markup = renderToStaticMarkup(
    <IqujiMultiSelect
      disabled
      label="服务器"
      onChange={() => {}}
      options={options}
      value={[]}
    />,
  );
  const document = new DOMParser().parseFromString(markup, "text/html");
  const trigger = document.querySelector("[aria-haspopup='listbox']");
  expect(trigger?.hasAttribute("disabled")).toBe(true);
});

test("多选保留节点标签，键盘跳过禁用选项并提交全部值", async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const form = document.createElement("form");
  document.body.append(form);
  const root = createRoot(form);
  const changes: string[][] = [];
  try {
    await act(async () => {
      root.render(
        <IqujiMultiSelect
          name="letters"
          label="Letters"
          options={[
            { value: "one", label: <strong>One</strong>, textValue: "One" },
            { value: "two", label: "Two", disabled: true },
            { value: "three", label: "Three" },
          ]}
          value={["one", "two"]}
          onChange={(values) => changes.push(values)}
        />,
      );
    });
    expect(form.querySelector("strong")?.textContent).toBe("One");
    expect(form.textContent).not.toContain("[object Object]");
    expect(new FormData(form).getAll("letters")).toEqual(["one", "two"]);
    await act(async () => form.querySelector("button")?.click());
    const items = document.querySelectorAll<HTMLElement>('[role="option"]');
    expect(items.length).toBe(3);
    const press = (element: HTMLElement | undefined, key: string) =>
      element?.dispatchEvent(
        new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key }),
      );
    await act(async () => {
      press(items[0], "ArrowDown");
    });
    expect(document.activeElement === items[2]).toBe(true);
    await act(async () => {
      press(items[2], " ");
    });
    expect(changes).toEqual([["one", "two", "three"]]);
  } finally {
    await act(async () => root.unmount());
    form.remove();
  }
});
