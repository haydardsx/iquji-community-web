import { afterEach, expect, test } from "bun:test";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  IqujiCalendar,
  parseIqujiCalendarDate,
  formatIqujiCalendarDate,
} from "./forms/calendar.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root | undefined;

afterEach(async () => {
  await act(async () => {
    root?.unmount();
  });
  root = undefined;
  document.body.replaceChildren();
});

test("日期解析按本地日历校验闰年并规范化位数", () => {
  expect(parseIqujiCalendarDate("1900-02-29")).toBeNull();
  expect(parseIqujiCalendarDate("2000-02-29")).not.toBeNull();
  const date = parseIqujiCalendarDate("0088-2-9");
  if (!date) throw new Error("Missing date");
  expect(formatIqujiCalendarDate(date)).toBe("0088-02-09");
});

test("非受控日历选择和清空日期，今天遵守范围，键盘跳过禁用日期", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  const dates: string[] = [];
  await act(async () => {
    root?.render(
      <IqujiCalendar
        defaultValue="2000-02-28"
        disabledDate={(date) => date.getDate() === 29}
        max="2001-12-31"
        onChange={(date) => dates.push(date)}
      />,
    );
  });
  const day = (date: string) =>
    host.querySelector<HTMLButtonElement>(`button[aria-label="${date}"]`);
  const today = host.querySelector<HTMLButtonElement>(
    ".iquji-calendar__footer-btn",
  );
  expect(today?.disabled).toBe(true);
  today?.click();
  expect(dates).toEqual([]);
  expect(host.querySelectorAll('td button[tabindex="0"]').length).toBe(1);
  await act(async () => {
    day("2000-02-28")?.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    );
  });
  expect(document.activeElement === day("2000-03-01")).toBe(true);
  await act(async () => day("2000-03-01")?.click());
  expect(dates).toEqual(["2000-03-01"]);
  expect(day("2000-03-01")?.getAttribute("aria-pressed")).toBe("true");
  await act(async () =>
    host
      .querySelector<HTMLButtonElement>(".iquji-calendar__footer-btn--clear")
      ?.click(),
  );
  expect(host.querySelector('[aria-pressed="true"]')).toBeNull();
});
