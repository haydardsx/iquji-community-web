import { afterEach, expect, test } from "bun:test";
import { undo } from "@codemirror/commands";
import type { EditorView } from "@codemirror/view";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { act, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { IqujiEditorColorControl } from "./editor-color-control.js";
import { renderIqujiEditorMarkdown } from "./markdown.js";
import {
  createIqujiTextPresetExtensions,
  formatIqujiEditorText,
  getIqujiTomlDiagnostics,
  IQUJI_EDITOR_PRESETS,
  isIqujiFormattablePreset,
} from "./presets.js";
import { IqujiRichTextContent } from "./rich-text-content.js";
import { createIqujiRichTextPreset } from "./rich-text-preset.js";
import { IqujiRichTextToolbar } from "./rich-text-toolbar.js";
import { IqujiTextEditor } from "./text-editor.js";

let root: Root | null = null;
let host: HTMLDivElement | null = null;
afterEach(async () => {
  await act(async () => root?.unmount());
  host?.remove();
  root = null;
});
const labels = {
  edit: "编辑",
  preview: "预览",
  format: "格式化",
  invalid: "格式无效",
};
const click = async (label: string) => {
  const target = [...document.querySelectorAll("button")].find(
    (node) => node.textContent === label,
  );
  if (!target) throw new Error(label);
  await act(async () => target.click());
};

test("Markdown 源码和历史在预览往返后保留，预览剔除脚本和远程资源", async () => {
  let view: EditorView | null = null;
  let saved = "---\nname: demo\n---\n\n# 标题\n";
  function Harness() {
    const [value, setValue] = useState(saved);
    return (
      <IqujiTextEditor
        preset="markdown"
        value={value}
        onChange={(next) => {
          saved = next;
          setValue(next);
        }}
        ariaLabel="正文"
        labels={labels}
        onReady={(value) => {
          view = value;
        }}
        footer={<div>文档页脚</div>}
      />
    );
  }
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(<Harness />));
  const current = view as EditorView | null;
  if (!current) throw new Error("编辑器未建立");
  await act(async () =>
    current.dispatch({
      changes: { from: current.state.doc.length, insert: "正文" },
    }),
  );
  await click("预览");
  await click("编辑");
  expect(view as EditorView | null).toBe(current);
  expect(saved).toEndWith("正文");
  await act(async () => undo(current));
  expect(saved).toBe("---\nname: demo\n---\n\n# 标题\n");
  expect(host.textContent).toContain("文档页脚");
  const safe = renderIqujiEditorMarkdown(
    "<script>alert(1)</script>\n\n![图片](https://example.invalid/a.png)\n\n[链接](javascript:alert(1))",
  );
  expect(safe).not.toContain("<script");
  expect(safe).not.toContain("<img");
  expect(safe).not.toContain("javascript:");
});

test("JSON 和 YAML 格式化只接受合法源码，YAML 保留注释", () => {
  expect(formatIqujiEditorText("json", '{"a":1}')).toBe('{\n  "a": 1\n}\n');
  expect(() => formatIqujiEditorText("json", '{"a":')).toThrow();
  expect(() => formatIqujiEditorText("yaml", "a: [")).toThrow();
  expect(formatIqujiEditorText("yaml", "# 注释\na: 1\n")).toContain("# 注释");
  expect(formatIqujiEditorText("text", "  原文\r\n")).toBe("  原文\r\n");
});

test("源码编辑器切换语言时更新无障碍名称和格式错误并保留选区", async () => {
  const views: EditorView[] = [];
  function Harness() {
    const [english, setEnglish] = useState(false);
    const [value, setValue] = useState('{"ready":');
    return (
      <>
        <button onClick={() => setEnglish(true)} type="button">
          English
        </button>
        <IqujiTextEditor
          ariaLabel={english ? "JSON editor" : "JSON 编辑器"}
          labels={
            english
              ? {
                  edit: "Edit",
                  preview: "Preview",
                  format: "Format",
                  invalid: "Invalid format",
                }
              : labels
          }
          onChange={setValue}
          onReady={(editor) => {
            if (editor) views.push(editor);
          }}
          preset="json"
          value={value}
        />
      </>
    );
  }
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root?.render(<Harness />));
  const current = views[0];
  if (!current) throw new Error("编辑器未建立");
  await act(async () =>
    current.dispatch({ selection: { anchor: 2, head: 7 } }),
  );
  await click("格式化");
  expect(host.querySelector("[role=status]")?.textContent).toBe(labels.invalid);

  await click("English");
  expect(views).toEqual([current]);
  expect(current.contentDOM.getAttribute("aria-label")).toBe("JSON editor");
  expect(
    current.state.sliceDoc(
      current.state.selection.main.from,
      current.state.selection.main.to,
    ),
  ).toBe("ready");
  expect(host.querySelector("[role=status]")?.textContent).toBe(
    "Invalid format",
  );
});

test("只读源码编辑器不渲染格式化按钮与空工具栏", () => {
  const readonlyMarkup = renderToStaticMarkup(
    <IqujiTextEditor
      ariaLabel="示例文档"
      labels={labels}
      onChange={() => undefined}
      preset="json"
      readOnly
      value='{"status":"succeeded"}'
    />,
  );
  expect(readonlyMarkup).not.toContain("格式化");
  expect(readonlyMarkup).not.toContain("iquji-editor-toolbar");

  const editableMarkup = renderToStaticMarkup(
    <IqujiTextEditor
      ariaLabel="编辑 JSON"
      labels={labels}
      onChange={() => undefined}
      preset="json"
      value='{"status":"succeeded"}'
    />,
  );
  expect(editableMarkup).toContain("格式化");
  expect(editableMarkup).toContain("iquji-editor-toolbar");
});

test("TOML 提供语法高亮与诊断，且不参与格式化", () => {
  expect(IQUJI_EDITOR_PRESETS).toContain("toml");
  expect(createIqujiTextPresetExtensions("toml").length).toBeGreaterThan(0);
  expect(isIqujiFormattablePreset("toml")).toBe(false);
  expect(formatIqujiEditorText("toml", "a = 1\n")).toBe("a = 1\n");
  expect(getIqujiTomlDiagnostics('title = "Sample"\npages = 12\n')).toEqual([]);
  expect(getIqujiTomlDiagnostics("")).toEqual([]);
  const invalid = getIqujiTomlDiagnostics('title = "Sample"\npages = \n');
  expect(invalid).toHaveLength(1);
  expect(invalid[0]?.from).toBe(25);
  expect(invalid[0]?.message.length).toBeGreaterThan(0);
});

test("富文本颜色覆盖精确选区且可撤销，拒绝 CSS 与非规范颜色", () => {
  const editor = new Editor({
    extensions: createIqujiRichTextPreset().extensions,
    content: "<p>前正文后</p>",
  });
  editor.commands.setTextSelection({ from: 2, to: 4 });
  expect(editor.commands.setTextColor("#123456")).toBe(true);
  expect(editor.commands.setHighlight({ color: "#a1b2c3" })).toBe(true);
  expect(editor.getJSON().content?.[0]?.content?.[1]?.marks).toEqual([
    { type: "highlight", attrs: { color: "#a1b2c3" } },
    { type: "textColor", attrs: { color: "#123456" } },
  ]);
  for (const color of ["red", "#ABCDEF0", "#fff", "var(--color)"]) {
    expect(editor.commands.setTextColor(color)).toBe(false);
    expect(editor.commands.setHighlight({ color })).toBe(false);
  }
  expect(editor.commands.setTextColor("#ABCDEF")).toBe(true);
  expect(editor.commands.undo()).toBe(true);
  expect(editor.getText()).toBe("前正文后");
  editor.destroy();
});

test("仅启用缩放时无需下划线或对齐扩展，图标按钮保留可访问名称", () => {
  const editor = new Editor({
    extensions: [StarterKit],
    content: "<p>正文</p>",
  });
  const markup = renderToStaticMarkup(
    <IqujiRichTextToolbar
      editor={editor}
      tools={["zoom"]}
      zoom={100}
      onZoom={() => undefined}
      t={(key) =>
        ({
          zoomOut: "缩小",
          zoomIn: "放大",
          resetZoom: "重置缩放",
          toolbar: "工具栏",
          toolbarDocument: "文档工具",
        })[key] ?? key
      }
    />,
  );
  expect(markup.match(/iquji-icon-button--compact/gu)?.length).toBe(2);
  expect(markup.match(/width="15" height="15"/gu)?.length).toBe(2);
  expect(markup).toContain('aria-label="缩小"');
  expect(markup).toContain('aria-label="放大"');
  editor.destroy();
});

test("色板在等价正文重建后绑定当前文档选区，关闭后的旧按钮不再写入", async () => {
  const editor = new Editor({
    extensions: createIqujiRichTextPreset().extensions,
    content: "<p>前正文后</p>",
  });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () =>
    root?.render(
      <>
        <IqujiRichTextContent editor={editor} />
        <IqujiEditorColorControl
          editor={editor}
          kind="highlight"
          labels={{
            label: "颜色",
            defaultLabel: "默认",
            customLabel: "自定义",
            hexLabel: "色值",
            applyLabel: "应用",
            cancelLabel: "取消",
          }}
          colorLabel={(value) => value}
        />
      </>,
    ),
  );
  await act(async () => {
    editor.view.focus();
    editor.commands.setTextSelection({ from: 2, to: 4 });
  });
  await click("颜色");
  const option = (label: string) =>
    [
      ...document.querySelectorAll<HTMLButtonElement>(
        ".iquji-popover-popup[data-open] button",
      ),
    ].find((node) => node.textContent === label);
  const blue = option("blue"),
    green = option("green");
  if (!blue || !green) throw new Error("色板未打开");
  await act(async () => {
    editor.commands.setContent(editor.getJSON(), false);
    editor.commands.setTextSelection({ from: 2, to: 4 });
  });
  await act(async () => blue.click());
  expect(editor.getJSON().content?.[0]?.content?.[1]?.marks).toEqual([
    { type: "highlight", attrs: { color: "blue" } },
  ]);
  await act(async () => green.click());
  expect(editor.getJSON().content?.[0]?.content?.[1]?.marks).toEqual([
    { type: "highlight", attrs: { color: "blue" } },
  ]);
  await act(async () => root?.unmount());
  root = null;
  editor.destroy();
});

test("大文本组合输入事务保留选区，切换只读不重建编辑器", async () => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  let value = "line\n".repeat(20000);
  const views: EditorView[] = [];
  const render = (readOnly: boolean) =>
    act(async () =>
      root?.render(
        <IqujiTextEditor
          preset="text"
          value={value}
          onChange={(next) => {
            value = next;
          }}
          ariaLabel="文档"
          labels={labels}
          readOnly={readOnly}
          onReady={(view) => {
            if (view) views.push(view);
          }}
        />,
      ),
    );
  await render(false);
  const view = views[0];
  if (!view) throw new Error("编辑器未建立");
  await act(async () => {
    view.dispatch({
      changes: { from: 0, to: 4, insert: "例子" },
      selection: { anchor: 2 },
      userEvent: "input.type.compose",
    });
  });
  await render(true);
  expect(views).toHaveLength(1);
  expect(value.startsWith("例子\n")).toBe(true);
  expect(view.state.selection.main.anchor).toBe(2);
  expect(view.state.readOnly).toBe(true);
});

test("服务端 Markdown 在无 DOM 时输出安全文本", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "document");
  if (!descriptor) throw new Error("测试环境缺少 document");
  try {
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: undefined,
    });
    expect(renderIqujiEditorMarkdown("<b>&")).toBe("&lt;b&gt;&amp;");
  } finally {
    Object.defineProperty(globalThis, "document", descriptor);
  }
});

test("只导入布局、文本或富文本时不加载无关引擎", async () => {
  const scanner = new Bun.Transpiler({ loader: "tsx" });
  for (const entry of ["index", "text", "rich-text"]) {
    const dependencies = new Set([`./${entry}.js`]);
    for (const id of dependencies) {
      if (!id.startsWith(".")) continue;
      const name = `${import.meta.dir}/${id.slice(0, -3)}.ts`;
      const ts = Bun.file(name);
      const source = await ((await ts.exists())
        ? ts
        : Bun.file(`${name}x`)
      ).text();
      for (const dependency of scanner.scanImports(source))
        dependencies.add(dependency.path);
    }
    expect([...dependencies].some((id) => id.startsWith("@codemirror/"))).toBe(
      entry === "text",
    );
    expect([...dependencies].some((id) => id.startsWith("@tiptap/"))).toBe(
      entry === "rich-text",
    );
  }
});
