import "@iquji-community/web-editor/styles.css";
import { IqujiSelect } from "@iquji-community/web-component";
import {
  IqujiEditorLayout,
  IqujiEditorViewport,
} from "@iquji-community/web-editor";
import {
  createIqujiRichTextPreset,
  getIqujiEditorHighlightCss,
  IQUJI_EDITOR_ALIGNMENT_TOOLS,
  IQUJI_EDITOR_HIGHLIGHT_COLORS,
  IQUJI_EDITOR_HIGHLIGHT_PALETTE,
  IQUJI_EDITOR_TEXT_PALETTE,
  IqujiEditorColorControl,
  IqujiEditorHighlight,
  type IqujiEditorHighlightPreset,
  IqujiEditorTextColor,
  IqujiRichTextContent,
  IqujiRichTextEditor,
  type IqujiRichTextEditorProps,
  IqujiRichTextToolbar,
  isIqujiEditorColor,
  isIqujiEditorHighlightColor,
  useIqujiRichTextEditor,
} from "@iquji-community/web-editor/rich-text";
import {
  createIqujiTextPresetExtensions,
  formatIqujiEditorText,
  getIqujiTomlDiagnostics,
  getIqujiYamlDiagnostics,
  IQUJI_FORMATTABLE_PRESETS,
  IqujiTextEditor,
  type IqujiTextSelection,
  isIqujiFormattablePreset,
  renderIqujiEditorMarkdown,
} from "@iquji-community/web-editor/text";
import { useEffect, useMemo, useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

const PRESETS = ["markdown", "json", "yaml", "toml", "shell", "text"] as const;
type TextPreset = (typeof PRESETS)[number];

type BilingualText = readonly [chinese: string, english: string];

const SAMPLE_VALUES: Record<TextPreset, BilingualText> = {
  markdown: [
    "# 城市漫步指南\n\n从图书馆出发，沿河走到老桥。\n\n## 沿途停留\n\n- 河岸书店\n- 旧车站",
    "# City walk guide\n\nStart at the library and follow the river to the old bridge.\n\n## Stops along the way\n\n- Riverside bookshop\n- Old station",
  ],
  json: ['{\n  "ready": true\n}\n', '{\n  "ready": true\n}\n'],
  yaml: ["ready: true\n", "ready: true\n"],
  shell: [
    '# 示例\nprintf "%s\\n" "$MESSAGE" | sort\n',
    '# Example\nprintf "%s\\n" "$MESSAGE" | sort\n',
  ],
  toml: [
    'host = "example.com"\nport = 8080\n',
    'host = "example.com"\nport = 8080\n',
  ],
  text: [
    "在这里输入文字，换行和空格都会保留。",
    "Type here to keep line breaks and spaces.",
  ],
};

const COLOR_LABELS: Record<IqujiEditorHighlightPreset, BilingualText> = {
  yellow: ["黄色", "Yellow"],
  green: ["绿色", "Green"],
  blue: ["蓝色", "Blue"],
  purple: ["紫色", "Purple"],
  pink: ["粉色", "Pink"],
};

const TOOLBAR_TEXT: Record<string, BilingualText> = {
  toolbar: ["富文本工具栏", "Rich text toolbar"],
  toolbarText: ["文字格式", "Text formatting"],
  toolbarDocument: ["文档格式", "Document formatting"],
  toolbarStyles: ["文字样式", "Text styles"],
  toolbarMarks: ["文字标记", "Text marks"],
  toolbarHistory: ["编辑历史", "Edit history"],
  toolbarParagraph: ["段落格式", "Paragraph formatting"],
  toolbarAlignment: ["段落对齐", "Paragraph alignment"],
  toolbarView: ["视图", "View"],
  textStyle: ["文字样式", "Text style"],
  paragraph: ["正文", "Paragraph"],
  heading1: ["一级标题", "Heading 1"],
  heading2: ["二级标题", "Heading 2"],
  heading3: ["三级标题", "Heading 3"],
  bold: ["加粗", "Bold"],
  italic: ["斜体", "Italic"],
  underline: ["下划线", "Underline"],
  undo: ["撤销", "Undo"],
  redo: ["重做", "Redo"],
  bulletList: ["无序列表", "Bulleted list"],
  orderedList: ["有序列表", "Numbered list"],
  "align.left": ["左对齐", "Align left"],
  "align.center": ["居中对齐", "Center"],
  "align.right": ["右对齐", "Align right"],
  "align.justify": ["两端对齐", "Justify"],
  zoomOut: ["缩小", "Zoom out"],
  resetZoom: ["恢复缩放", "Reset zoom"],
  zoomIn: ["放大", "Zoom in"],
};

function EditorUtilities() {
  const t = usePreviewText();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const markdown = mounted
    ? renderIqujiEditorMarkdown(
        t("**安全的 Markdown**", "**Sanitized Markdown**") +
          "\n\n<script></script>",
      )
    : "";
  const formatted = formatIqujiEditorText("json", '{"ready":true}');
  const diagnostics = getIqujiYamlDiagnostics("ready: true\nready: false");
  const tomlIssues = getIqujiTomlDiagnostics("serverPort = \n");
  const extensions = createIqujiTextPresetExtensions("json");
  const validColor = isIqujiEditorColor("#1d4ed8");
  const validHighlight = isIqujiEditorHighlightColor("yellow");
  return (
    <div className="catalog-preview-stack">
      <IqujiEditorLayout
        footer={
          <span className="catalog-preview-copy">
            {t(
              "应用可以传入底部内容。",
              "The application can supply a footer.",
            )}
          </span>
        }
        toolbar={
          <span className="catalog-preview-copy">
            {t("工具栏插槽", "Toolbar slot")}
          </span>
        }
      >
        <p className="catalog-preview-copy">
          {t(
            "编辑器布局组合工具栏、正文和扩展插槽。",
            "The editor layout combines the toolbar, content, and slots.",
          )}
        </p>
      </IqujiEditorLayout>
      <div className="catalog-preview-grid">
        {IQUJI_EDITOR_HIGHLIGHT_COLORS.map((name) => (
          <span className="catalog-color-swatch" key={name}>
            <i
              style={{ backgroundColor: IQUJI_EDITOR_HIGHLIGHT_PALETTE[name] }}
            />
            {t(...COLOR_LABELS[name])}
          </span>
        ))}
      </div>
      <dl className="catalog-preview-copy">
        <dt>{t("文字色板", "Text palette")}</dt>
        <dd>
          {t(
            `${IQUJI_EDITOR_TEXT_PALETTE.length} 种颜色`,
            `${IQUJI_EDITOR_TEXT_PALETTE.length} colors`,
          )}
        </dd>
        <dt>{t("颜色校验", "Color validation")}</dt>
        <dd>
          <code>#1d4ed8</code>{" "}
          {validColor ? t("有效", "valid") : t("无效", "invalid")}
          {" · "}
          {t("黄色", "Yellow")}{" "}
          <code>{getIqujiEditorHighlightCss("yellow")}</code>{" "}
          {validHighlight ? t("有效", "valid") : t("无效", "invalid")}
        </dd>
        <dt>{t("可格式化的预设", "Formattable presets")}</dt>
        <dd>
          {IQUJI_FORMATTABLE_PRESETS.map((preset) => preset.toUpperCase()).join(
            t("、", ", "),
          )}
        </dd>
        <dt>{t("TOML 格式化支持", "TOML formatting support")}</dt>
        <dd>
          {isIqujiFormattablePreset("toml")
            ? t("支持", "Supported")
            : t("不支持", "Unsupported")}
        </dd>
        <dt>{t("JSON 扩展数量", "JSON extension count")}</dt>
        <dd>{extensions.length}</dd>
        <dt>{t("语法诊断数量", "Syntax diagnostic count")}</dt>
        <dd>
          YAML ({diagnostics.length}) · TOML ({tomlIssues.length})
        </dd>
        <dt>{t("富文本标记标识", "Rich text mark identifiers")}</dt>
        <dd>
          <code>{IqujiEditorHighlight.name}</code> ·{" "}
          <code>{IqujiEditorTextColor.name}</code>
        </dd>
      </dl>
      <code className="catalog-code-block">{formatted}</code>
      <code className="catalog-code-block">{markdown}</code>
    </div>
  );
}

function RichTextAssemblyDemo() {
  const t = usePreviewText();
  const [zoom, setZoom] = useState(100);
  const [edited, setEdited] = useState(false);
  const sample = useMemo<IqujiRichTextEditorProps["value"]>(
    () => ({
      type: "doc",
      content: [
        {
          type: "heading",
          attrs: { level: 2 },
          content: [
            { type: "text", text: t("正文排版工具", "Text formatting tools") },
          ],
        },
        {
          type: "paragraph",
          content: [
            {
              type: "text",
              text: t(
                "选择文字后可调整颜色、格式与对齐方式。",
                "Select text to change its color, formatting, or alignment.",
              ),
            },
          ],
        },
      ],
    }),
    [t],
  );
  const assembly = useMemo(() => createIqujiRichTextPreset(), []);
  const editor = useIqujiRichTextEditor({
    assembly,
    content: sample,
    editable: true,
    editorProps: {
      attributes: {
        class: "iquji-rich-editor",
        "aria-label": t("富文本排版示例", "Rich text formatting example"),
      },
    },
    onUpdate: () => setEdited(true),
  });
  useEffect(() => {
    if (
      !edited &&
      editor &&
      !editor.isDestroyed &&
      JSON.stringify(editor.getJSON()) !== JSON.stringify(sample)
    ) {
      editor.commands.setContent(sample, false);
    }
  }, [edited, editor, sample]);
  const labels = {
    label: t("文字颜色", "Text color"),
    defaultLabel: t("恢复默认", "Restore default"),
    customLabel: t("自定义颜色", "Custom color"),
    hexLabel: t("十六进制", "Hex value"),
    applyLabel: t("应用", "Apply"),
    cancelLabel: t("取消", "Cancel"),
  };
  const toolbar = (
    <IqujiRichTextToolbar
      editor={editor}
      onZoom={setZoom}
      slots={{
        marks: (
          <>
            <IqujiEditorColorControl
              colorLabel={(color) =>
                isIqujiEditorHighlightColor(color) && !isIqujiEditorColor(color)
                  ? t(...COLOR_LABELS[color])
                  : color
              }
              editor={editor}
              kind="highlight"
              labels={{ ...labels, label: t("背景色", "Highlight color") }}
            />
            <IqujiEditorColorControl
              colorLabel={(color) => color}
              editor={editor}
              kind="textColor"
              labels={labels}
            />
          </>
        ),
      }}
      t={(key) => {
        const label = TOOLBAR_TEXT[key];
        return label ? t(...label) : key;
      }}
      tools={[
        "textStyle",
        "bold",
        "italic",
        "underline",
        "highlight",
        "textColor",
        "undo",
        "redo",
        "bulletList",
        "orderedList",
        "zoom",
        ...Object.values(IQUJI_EDITOR_ALIGNMENT_TOOLS),
      ]}
      zoom={zoom}
    />
  );
  return (
    <IqujiEditorViewport
      footer={
        <span className="catalog-preview-copy">
          {t(`本地草稿 · 缩放 ${zoom}%`, `Local draft · Zoom ${zoom}%`)}
        </span>
      }
      toolbar={toolbar}
      zoom={zoom}
    >
      <IqujiRichTextContent editor={editor} />
    </IqujiEditorViewport>
  );
}

function EditorDemo() {
  const t = usePreviewText();
  const [preset, setPreset] = useState<TextPreset>("markdown");
  const [drafts, setDrafts] = useState<Partial<Record<TextPreset, string>>>({});
  const [advanced, setAdvanced] = useState(false);
  const [selection, setSelection] = useState<IqujiTextSelection>();
  const [richDraft, setRichDraft] =
    useState<IqujiRichTextEditorProps["value"]>();
  const value = drafts[preset] ?? t(...SAMPLE_VALUES[preset]);
  const richValue = richDraft ?? {
    type: "doc",
    content: [
      {
        type: "paragraph",
        content: [
          {
            type: "text",
            text: t(
              "试着输入一段文字，选中后按 Ctrl 或 ⌘ 加 B 来加粗。",
              "Type a sentence and select a word. Press Ctrl+B or ⌘B to make it bold.",
            ),
          },
        ],
      },
    ],
  };
  const assembly = useMemo(() => createIqujiRichTextPreset(), []);
  const presetLabel = (option: TextPreset) => {
    if (option === "shell") return "Shell";
    if (option === "text") return t("纯文本", "Plain text");
    return option === "markdown" ? "Markdown" : option.toUpperCase();
  };

  return (
    <div className="catalog-preview-stack catalog-preview-wide">
      <div
        className="catalog-preview-grid"
        style={{ justifyContent: "space-between" }}
      >
        <strong>{t("源码编辑", "Source editor")}</strong>
        <IqujiSelect<TextPreset>
          aria-label={t("文档格式", "Document format")}
          style={{ width: "10rem", maxWidth: "100%" }}
          compact
          value={preset}
          onValueChange={(next) => {
            if (next) setPreset(next);
          }}
          options={PRESETS.map((option) => ({
            value: option,
            label: presetLabel(option),
          }))}
        />
      </div>
      <IqujiTextEditor
        ariaLabel={t(
          `${presetLabel(preset)}编辑器`,
          `${presetLabel(preset)} editor`,
        )}
        footer={
          <span>
            {t(`${value.length} 个字符`, `${value.length} characters`)}
            {selection?.text &&
              t(
                ` · 已选中 ${selection.text.length} 个字符`,
                ` · ${selection.text.length} selected`,
              )}
          </span>
        }
        labels={{
          edit: t("编辑", "Edit"),
          preview: t("预览", "Preview"),
          format: t("格式化", "Format"),
          invalid: t("内容格式无效", "Invalid content format"),
        }}
        onChange={(next) =>
          setDrafts((values) => ({ ...values, [preset]: next }))
        }
        onSelectionChange={setSelection}
        preset={preset}
        value={value}
      />
      <strong style={{ marginBlockStart: "var(--iquji-space-4)" }}>
        {t("富文本排版", "Rich text formatting")}
      </strong>
      <RichTextAssemblyDemo />
      <details onToggle={(event) => setAdvanced(event.currentTarget.open)}>
        <summary style={{ cursor: "pointer" }}>
          {t(
            "查看基础编辑器、颜色和格式化示例",
            "Explore the basic editor, colors and formatting",
          )}
        </summary>
        {advanced && (
          <>
            <IqujiRichTextEditor
              ariaLabel={t("富文本编辑器", "Rich text editor")}
              assembly={assembly}
              onChange={setRichDraft}
              value={richValue}
            />
            <EditorUtilities />
          </>
        )}
      </details>
    </div>
  );
}

export const editorPreviews: readonly ComponentPreview[] = [
  {
    id: "editor-presets",
    name: "源码与富文本编辑器",
    packageId: "editor",
    packageName: "@iquji-community/web-editor",
    category: "编辑器",
    description:
      "切换文档格式查看语法高亮，预览 Markdown，或用工具栏调整文字的颜色和对齐方式。",
    keywords:
      "editor markdown json yaml toml shell text rich text tiptap toolbar colors config",
    render: () => <EditorDemo />,
  },
];
