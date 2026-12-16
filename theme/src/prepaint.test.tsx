import { runInNewContext } from "node:vm";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createThemePrepaintScript,
  IqujiThemePrepaintScript,
  parseDensity,
  parseThemeMode,
  resolveThemeMode,
} from "./index.js";

test("resolves only canonical theme values", () => {
  expect(parseDensity("compact")).toBe("compact");
  expect(parseDensity("standard")).toBe("standard");
  expect(parseDensity("spacious")).toBe("spacious");
  expect(parseDensity("comfortable")).toBeUndefined();
  expect(parseThemeMode("dark")).toBe("dark");
  expect(parseThemeMode("auto")).toBeUndefined();
  expect(resolveThemeMode("system", true)).toBe("dark");
  expect(resolveThemeMode("system", false)).toBe("light");
});

test("首帧脚本从独立密度键读取有效偏好并忽略无效值", () => {
  const valid = createThemePrepaintScript({
    densityStorageKey: "consumer.density",
    density: "compact",
  });
  for (const saved of ["standard", "spacious", "invalid", null]) {
    const documentElement = { dataset: { density: "" }, style: {} };
    runInNewContext(valid, {
      document: { documentElement },
      matchMedia: () => ({ matches: false }),
      localStorage: { getItem: (key: string) => key === "consumer.density" ? saved : null },
    });
    expect(documentElement.dataset.density).toBe(parseDensity(saved) ?? "compact");
  }
});

test("creates an inline prepaint script without leaking raw storage keys", () => {
  const key = `example.theme"</script>`;
  const script = createThemePrepaintScript({ storageKey: key });
  const markup = renderToStaticMarkup(
    <IqujiThemePrepaintScript nonce="nonce-value" storageKey={key} />,
  );

  expect(script).toContain("e.dataset.theme");
  expect(script).not.toContain("</script>");
  expect(script).toContain("\\u003c/script>");
  expect(markup).toContain('nonce="nonce-value"');
});
