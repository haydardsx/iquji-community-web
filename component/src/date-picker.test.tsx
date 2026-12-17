import { afterEach, expect, test } from "bun:test";
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { IqujiDatePicker } from "./forms/date-picker.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const roots: Root[] = [];

afterEach(async () => {
  await act(async () => {
    for (const root of roots.splice(0)) root.unmount();
  });
  document.body.replaceChildren();
});

function ControlledDatePicker({
  onChange,
}: {
  onChange: (value: string | null) => void;
}) {
  const [value, setValue] = useState<string | null>("2001-02-03");
  return (
    <IqujiDatePicker
      aria-label="发布日期"
      onChange={(nextValue) => {
        setValue(nextValue);
        onChange(nextValue);
      }}
      value={value}
    />
  );
}

test("清除按钮独立于 DatePicker 触发器并清空受控日期", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  const values: Array<string | null> = [];

  await act(async () => {
    root.render(
      <ControlledDatePicker onChange={(value) => values.push(value)} />,
    );
  });

  const trigger = host.querySelector<HTMLButtonElement>(
    'button[aria-haspopup="dialog"]',
  );
  const clearButton = host.querySelector<HTMLButtonElement>(
    'button[aria-label="清除日期"]',
  );
  expect(trigger).not.toBeNull();
  expect(clearButton).not.toBeNull();
  expect(clearButton?.tabIndex).toBe(0);
  expect(trigger?.contains(clearButton)).toBe(false);
  expect(host.querySelector("button button")).toBeNull();

  await act(async () => clearButton?.click());

  expect(values).toEqual([null]);
  expect(trigger?.textContent).toContain("请选择日期");
  expect(host.querySelector('button[aria-label="清除日期"]')).toBeNull();
});

test("日期选择器按语言显示默认占位和清除操作名称", () => {
  const empty = renderToStaticMarkup(<IqujiDatePicker locale="en-US" />);
  const selected = renderToStaticMarkup(
    <IqujiDatePicker locale="en-US" value="2001-02-03" />,
  );

  expect(empty).toContain("Select a date");
  expect(selected).toContain('aria-label="Clear date"');
});

test("日期按表单字段名提交，清空后执行必填校验并支持原生重置", async () => {
  const form = document.createElement("form");
  document.body.append(form);
  const root = createRoot(form);
  roots.push(root);
  await act(async () => {
    root.render(
      <>
        <IqujiDatePicker name="birthday" defaultValue="2000-2-3" required />
        <IqujiDatePicker name="disabled" defaultValue="2000-02-04" disabled />
      </>,
    );
  });
  expect(new FormData(form).get("birthday")).toBe("2000-02-03");
  expect(new FormData(form).has("disabled")).toBe(false);
  await act(async () =>
    form
      .querySelector<HTMLButtonElement>(".iquji-date-picker__clear-btn")
      ?.click(),
  );
  expect(new FormData(form).get("birthday")).toBe("");
  expect(form.checkValidity()).toBe(false);
  await act(async () => form.reset());
  expect(new FormData(form).get("birthday")).toBe("2000-02-03");
  expect(form.checkValidity()).toBe(true);
});
