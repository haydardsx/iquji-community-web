import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";
import type { ComponentPreviewId } from "./catalog";
import { guideAdvice, propertyNotes } from "./component-advice";
import { minimalExample } from "./component-snippets";
import { previewTexts } from "./i18n/catalog-text";

type PublicApi = {
  name: string;
  kind: "value" | "type";
  entry: string;
  sourcePath: string;
  signature: string;
};

const root = resolve(import.meta.dir, "../..");
const api: Record<string, PublicApi[]> = JSON.parse(
  readFileSync(resolve(root, "docs/api.json"), "utf8"),
);
const entries = new Map(
  Object.entries(api).flatMap(([pkg, rows]) =>
    rows.map(
      (row) =>
        [
          row.name,
          {
            ...row,
            module: `@iquji-community/web-${pkg}${row.entry.slice(1)}`,
          },
        ] as const,
    ),
  ),
);

const topics: Partial<Record<ComponentPreviewId, string[]>> = {
  notification: ["IqujiNotificationProvider", "useIqujiNotification"],
  alert: ["IqujiAlert", "IqujiDiagnosticBanner"],
  calendar: [
    "IqujiCalendar",
    "parseIqujiCalendarDate",
    "formatIqujiCalendarDate",
  ],
  tooltip: ["IqujiTooltip", "IqujiActionTooltipProvider"],
  "color-picker": ["IqujiColorPicker", "normalizeIqujiColor"],
  "overlay-scope": [
    "IqujiOverlayScopeProvider",
    "IqujiOverlayProvider",
    "useIqujiOverlayContainer",
  ],
  "log-viewer": ["IqujiLogViewer", "parseIqujiLogLine"],
  "editor-presets": [
    "IqujiTextEditor",
    "IqujiRichTextEditor",
    "IqujiEditorLayout",
    "IqujiEditorViewport",
    "IqujiRichTextToolbar",
    "useIqujiRichTextEditor",
    "createIqujiRichTextPreset",
    "createIqujiTextPresetExtensions",
    "formatIqujiEditorText",
    "renderIqujiEditorMarkdown",
  ],
  "i18n-provider": [
    "IqujiLocaleProvider",
    "useIqujiLocale",
    "parseIqujiLocale",
    "createIqujiTranslator",
  ],
  "icons-gallery": ["IqujiIcon"],
  "motion-provider": [
    "IqujiMotionProvider",
    "IqujiMotion",
    "IQUJI_MOTION_PRESETS",
    "IQUJI_MOTION_VARIANTS",
  ],
  "network-transport": [
    "createIqujiHttpTransport",
    "createIqujiJsonTransport",
    "IqujiHttpTimeoutError",
    "IqujiJsonTransportError",
  ],
  "query-client": [
    "IqujiQueryProvider",
    "createIqujiQueryClient",
    "shouldRetryIqujiQuery",
    "isIqujiAuthorizationQueryError",
  ],
  "theme-appearance": ["IqujiThemeScope", "useIqujiTheme"],
  "theme-preferences": [
    "IqujiThemeProvider",
    "IqujiThemeScope",
    "useIqujiTheme",
    "IqujiThemePrepaintScript",
    "createIqujiThemePrepaintScript",
  ],
  "terminal-connection": ["createIqujiTerminalConnection"],
};

function publicApi(name: string) {
  const row = entries.get(name);
  if (!row)
    throw new Error(`Missing public declaration in docs/api.json for ${name}`);
  return row;
}

function declarations() {
  const paths = [
    ...new Set(
      Array.from(entries.values(), (row) => resolve(root, row.sourcePath)),
    ),
  ];
  const program = ts.createProgram(paths, {
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    skipLibCheck: true,
    strict: true,
    jsx: ts.JsxEmit.ReactJSX,
    types: [],
  });
  const checker = program.getTypeChecker();
  const defaults = new Map<string, Map<string, string>>();
  const declared = new Map<string, ts.Type>();
  const signatures = new Map<string, string>();
  for (const path of paths) {
    const source = program.getSourceFile(path);
    if (!source) throw new Error(`Missing API source ${path}`);
    // Use the shipped declaration rather than inferring a function type from
    // an implementation signature that can contain parameter initializers.
    const declarationPath = path
      .replace("/src/", "/dist/")
      .replace(/\.tsx?$/u, ".d.ts");
    const file = ts.createSourceFile(
      declarationPath,
      readFileSync(declarationPath, "utf8"),
      ts.ScriptTarget.Latest,
    );
    for (const statement of file.statements) {
      const name = ts.isVariableStatement(statement)
        ? statement.declarationList.declarations[0]?.name
        : ts.isClassDeclaration(statement) ||
            ts.isFunctionDeclaration(statement) ||
            ts.isTypeAliasDeclaration(statement) ||
            ts.isInterfaceDeclaration(statement)
          ? statement.name
          : undefined;
      if (name && ts.isIdentifier(name))
        signatures.set(name.text, statement.getText(file));
    }
    const visit = (node: ts.Node) => {
      if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
        const name = node.name.text;
        if (entries.has(name))
          declared.set(name, checker.getTypeAtLocation(node));
      }
      if (
        (ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node)) &&
        node.name
      ) {
        const values = new Map<string, string>();
        for (const parameter of node.parameters) {
          if (!ts.isObjectBindingPattern(parameter.name)) continue;
          for (const binding of parameter.name.elements) {
            if (binding.initializer)
              values.set(
                (binding.propertyName ?? binding.name).getText(),
                binding.initializer.getText().replace(/\s+/gu, " "),
              );
          }
        }
        if (values.size > 0) defaults.set(node.name.text, values);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return { checker, declared, defaults, signatures };
}

let cached: ReturnType<typeof declarations> | undefined;

function metadata() {
  cached ??= declarations();
  return cached;
}

// The native HTML attribute interfaces also include props irrelevant to the
// rendered element. Keep their complete type reference in the disclosure.
const native: Record<string, string[]> = {
  IqujiButton: ["children", "disabled", "onClick", "type"],
  IqujiIconButton: ["disabled", "onClick", "type"],
  IqujiButtonLink: ["children", "href", "onClick"],
  IqujiInput: [
    "type",
    "name",
    "value",
    "defaultValue",
    "onChange",
    "placeholder",
    "required",
    "disabled",
    "readOnly",
  ],
  IqujiTextarea: [
    "rows",
    "name",
    "value",
    "defaultValue",
    "onChange",
    "placeholder",
    "required",
    "disabled",
    "readOnly",
  ],
};
const choice = [
  "name",
  "value",
  "checked",
  "defaultChecked",
  "onChange",
  "disabled",
  "required",
];
for (const name of [
  "IqujiCheckbox",
  "IqujiRadio",
  "IqujiSwitch",
  "IqujiSettingsSwitchRow",
])
  native[name] = choice;

function propTable(name: string, typeName: string, zh: boolean) {
  const { checker, declared, defaults } = metadata();
  const type = declared.get(typeName);
  if (!type) throw new Error(`Missing props for ${name}`);
  const values = defaults.get(name);
  const rows: string[] = [];
  const fields = checker.getPropertiesOfType(type);
  for (const [key, notes] of Object.entries(propertyNotes)) {
    const symbol = fields.find((field) => field.name === key);
    const declaration = symbol?.declarations?.[0];
    if (!symbol || !declaration) continue;
    if (
      declaration.getSourceFile().fileName.includes("node_modules/") &&
      !(native[name] ?? ["children"]).includes(key)
    )
      continue;
    const fieldType = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const required = !(symbol.flags & ts.SymbolFlags.Optional);
    const field = checker
      .typeToString(fieldType, declaration, ts.TypeFormatFlags.NoTruncation)
      .replace(/import\("[^"]+"\)\./gu, "");
    const label = required ? field : field.replace(/ \| undefined$/u, "");
    const value = values?.get(key);
    const fallback = required
      ? zh
        ? "必填"
        : "Required"
      : value
        ? inline(value)
        : "—";
    const note = notes[zh ? 0 : 1];
    rows.push(
      `| ${inline(key)} | ${note} | ${fallback} | ${inline(label.length > 100 ? `${typeName}["${key}"]` : label)} |`,
    );
  }
  if (!rows.length)
    throw new Error(`Missing property descriptions for ${typeName}`);
  return [
    zh
      ? "| 属性 | 用途 | 默认值 | 类型 |"
      : "| Property | Purpose | Default | Type |",
    "| --- | --- | --- | --- |",
    ...rows,
  ].join("\n");
}

function inline(value: string) {
  return `\`${value.replaceAll("|", "\\|").replaceAll("`", "'")}\``;
}

function signatures(names: string[], types: string[]) {
  const { signatures } = metadata();
  const lines: string[] = [];
  const pending = new Set([...names, ...types]);
  for (const name of pending) {
    const signature = signatures.get(name);
    if (!signature) throw Error(`Missing declaration for ${name}`);
    lines.push(signature);
    for (const id of signature.match(/\b\w+\b/gu) ?? []) {
      if (
        entries.get(id)?.kind === "type" ||
        (signatures.has(id) &&
          /(?:Props|Accessibility|EncodeFrame|IQUJI_ICONS)$/u.test(id))
      )
        pending.add(id);
    }
  }
  return lines.join("\n\n");
}

export function getComponentGuide(
  id: ComponentPreviewId,
  language: "zh" | "en",
  source: string,
): { symbols: string[]; related: ComponentPreviewId[]; markdown: string } {
  const zh = language === "zh";
  const symbols = [
    ...(topics[id] ?? [
      "Iquji" +
        id
          .split("-")
          .map((word) => word.slice(0, 1).toUpperCase() + word.slice(1))
          .join(""),
    ]),
  ];
  const primary = symbols[0];
  if (!primary) throw new Error(`Empty topic ${id}`);
  const pkg = publicApi(primary).module.split("/").slice(0, 2).join("/");
  if (
    pkg !== "@iquji-community/web-component" &&
    id !== "terminal-connection"
  ) {
    for (const name of source.match(/\b(?:\w*Iquji\w+|IQUJI_\w+)\b/gu) ?? []) {
      const row = entries.get(name);
      if (
        row?.kind === "value" &&
        row.module.split("/").slice(0, 2).join("/") === pkg &&
        !symbols.includes(name)
      )
        symbols.push(name);
    }
  }
  const types =
    id === "network-transport"
      ? ["IqujiHttpTransportOptions", "IqujiJsonTransportOptions"]
      : id === "terminal-connection"
        ? ["IqujiTerminalTransportOptions", "IqujiTerminalSurface"]
        : id === "editor-presets"
          ? ["IqujiTextEditorProps", "IqujiRichTextEditorProps"]
          : id === "notification"
            ? ["IqujiNotificationProviderProps", "IqujiNotificationOptions"]
            : [`${primary}Props`];
  const { related } = previewTexts[id];
  const advice = guideAdvice[id];
  const signature = signatures(symbols, types);
  const modules = [
    ...new Set(symbols.map((symbol) => publicApi(symbol).module)),
  ];
  const markdown = [
    zh ? "## 最小用法" : "## Minimal example",
    `\`\`\`tsx\n${minimalExample(id, (name) => publicApi(name).module)}\n\`\`\``,
    zh ? "## 常见用法与选择" : "## Common uses and alternatives",
    advice[zh ? 0 : 1],
    "## API",
    modules.map(inline).join(" · "),
    ...types.map((type, i) =>
      [
        types.length > 1 ? `### ${type}` : "",
        propTable(symbols[i] ?? primary, type, zh),
      ]
        .filter(Boolean)
        .join("\n\n"),
    ),
    zh
      ? "表中列出常用属性。破折号表示未声明固定默认值。"
      : "The table lists common properties. A dash indicates no fixed default is declared.",
    "<details>\n<summary>" +
      (zh ? "展开完整类型声明" : "View full type declarations") +
      "</summary>\n\n```ts\n" +
      signature +
      "\n```\n\n</details>",
    zh ? '<span id="使用与验证" />' : '<span id="usage-and-testing" />',
    zh ? "## 键盘与无障碍" : "## Keyboard and accessibility",
    advice[zh ? 2 : 3],
  ].join("\n\n");
  return { symbols, related, markdown };
}
