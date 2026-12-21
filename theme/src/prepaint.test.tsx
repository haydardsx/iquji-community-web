import { runInNewContext } from "node:vm";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createIqujiThemePrepaintScript,
  IqujiThemePrepaintScript,
  parseIqujiDensity,
  parseIqujiThemeMode,
  resolveIqujiThemeMode,
} from "./index.js";

test("resolves only canonical theme values", () => {
  expect(parseIqujiDensity("compact")).toBe("compact");
  expect(parseIqujiDensity("standard")).toBe("standard");
  expect(parseIqujiDensity("spacious")).toBe("spacious");
  expect(parseIqujiDensity("comfortable")).toBeUndefined();
  expect(parseIqujiThemeMode("dark")).toBe("dark");
  expect(parseIqujiThemeMode("auto")).toBeUndefined();
  expect(resolveIqujiThemeMode("system", true)).toBe("dark");
  expect(resolveIqujiThemeMode("system", false)).toBe("light");
});

test("首帧脚本从独立密度键读取有效偏好并忽略无效值", () => {
  const valid = createIqujiThemePrepaintScript({
    densityStorageKey: "consumer.density",
    density: "compact",
  });
  for (const saved of ["standard", "spacious", "invalid", null]) {
    const documentElement = { dataset: { density: "" }, style: {} };
    runInNewContext(valid, {
      document: { documentElement },
      matchMedia: () => ({ matches: false }),
      localStorage: {
        getItem: (key: string) => (key === "consumer.density" ? saved : null),
      },
    });
    expect(documentElement.dataset.density).toBe(
      parseIqujiDensity(saved) ?? "compact",
    );
  }
});

test("creates an inline prepaint script without leaking raw storage keys", () => {
  const key = `example.theme"</script>`;
  const script = createIqujiThemePrepaintScript({ storageKey: key });
  const markup = renderToStaticMarkup(
    <IqujiThemePrepaintScript nonce="nonce-value" storageKey={key} />,
  );

  expect(script).toContain("e.dataset.theme");
  expect(script).not.toContain("</script>");
  expect(script).toContain("\\u003c/script>");
  expect(markup).toContain('nonce="nonce-value"');
});

test("首帧恢复经校验的风格，不接受未知值或脚本片段", () => {
  const key = 'theme"</script>';
  const script = createIqujiThemePrepaintScript({
    presetStorageKey: key,
    preset: "linear",
  });
  expect(script).not.toContain("</script>");
  for (const saved of ["glassmorphism", "toString", null]) {
    const documentElement = { dataset: { preset: "" }, style: {} };
    runInNewContext(script, {
      document: { documentElement },
      matchMedia: () => ({ matches: false }),
      localStorage: {
        getItem: (name: string) => (name === key ? saved : null),
      },
    });
    expect(documentElement.dataset.preset).toBe(
      saved === "glassmorphism" ? saved : "linear",
    );
  }
});
