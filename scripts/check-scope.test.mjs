import assert from "node:assert/strict";
import { test } from "node:test";
import { quickScope } from "./check-scope.mjs";
import { packages } from "./package.mjs";

test("文档与工作流走策略测试，单包变更只验证依赖和本包", () => {
  assert.deepEqual(quickScope(["README.md", ".github/workflows/ci.yml"]), []);
  assert.deepEqual(quickScope(["editor/src/input.tsx"]), ["icons", "theme", "component", "editor"]);
  assert.deepEqual(quickScope(["query/bun.lock", "motion/package.json"]), ["motion", "query"]);
  assert.deepEqual(quickScope(["component/bun.lock"]), ["icons", "theme", "component"]);
  assert.deepEqual(quickScope(["editor/src/index.ts", "component/src/index.ts", "i18n/src/locales.ts"]),
    ["icons", "theme", "i18n", "component", "editor"]);
});

test("预览、共享配置或缺失基线使用全部模块的快速检查", () => {
  for (const files of [[], ["preview/src/index.tsx"], ["bun.lock"], ["docs/api.json"], ["scripts/check.mjs"],
    ["component/src/index.ts", "unknown.txt"], ["preview/bun.lock"]]) {
    assert.deepEqual(quickScope(files), [...packages, "preview"]);
  }
});
