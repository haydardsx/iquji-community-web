import { expect, test } from "bun:test";
import { resolve } from "node:path";
import ts from "typescript";
import type { ComponentPreviewId } from "./catalog";
import { getComponentGuide } from "./component-guide";
import { getExampleSources } from "./example-source";
import { previewTexts } from "./i18n/catalog-text";

test("双语组件文档的章节、关联页面和可复制的最小示例与公开类型一致", () => {
  const examples = new Map<string, string>();
  for (const lang of ["zh", "en"] as const) {
    const sources = getExampleSources(lang);
    expect([...sources.keys()].sort()).toEqual(
      Object.keys(previewTexts).sort(),
    );
    for (const id of Object.keys(previewTexts) as ComponentPreviewId[]) {
      const guide = getComponentGuide(id, lang, sources.get(id) ?? "");
      for (const target of guide.related) {
        expect(target).not.toBe(id);
        expect(sources.has(target), target).toBe(true);
      }
      expect(guide.markdown).toContain("## API\n");
      expect(guide.markdown).toContain(
        lang === "zh" ? "## 键盘与无障碍" : "## Keyboard and accessibility",
      );
      expect(guide.markdown).toContain("<details>");
      expect(guide.markdown).toContain(
        lang === "zh" ? "| 默认值 | 类型 |" : "| Default | Type |",
      );
      expect(guide.markdown).not.toContain("node_modules");
      const code = guide.markdown.match(/```tsx\n([\s\S]*?)\n```/u)?.[1];
      if (!code) throw new Error(`Missing minimal example for ${id}`);
      examples.set(resolve(import.meta.dir, `${lang}-${id}.tsx`), code);
    }
  }

  // Check the exact snippets people copy from the generated guide against the
  // installed packages. The virtual files require no build aliases or writes.
  const options: ts.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile;
  host.readFile = (path) => examples.get(path) ?? readFile(path);
  const program = ts.createProgram([...examples.keys()], options, host);
  const errors = ts.getPreEmitDiagnostics(program);
  expect(ts.formatDiagnostics(errors, host)).toBe("");
}, 30000);
