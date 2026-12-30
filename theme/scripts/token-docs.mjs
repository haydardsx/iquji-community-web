// The first matching family owns each default. All values and overrides come from the typed definitions.
const families = [
  ["Actions and emphasis", "操作与强调", /^color-(action-|accent)/],
  [
    "Feedback and disabled states",
    "反馈与禁用状态",
    /^color-(neutral|info|positive|warning|critical|disabled)-/,
  ],
  [
    "Focus and control boundaries",
    "焦点与控件边界",
    /^(focus-|control-focus-|color-focus|color-control-)/,
  ],
  [
    "Text selection and highlights",
    "选区与高亮",
    /^color-(selection|highlight-)/,
  ],
  ["Terminal", "终端", /^(color-terminal-|font-size-terminal)/],
  ["Surfaces, text and dividers", "表面、文字与分隔线", /^color-/],
  ["Typography", "字体与排版", /^(font|line-height|tracking)-/],
  ["Icon sizes", "图标尺寸", /^icon-/],
  ["Spacing", "间距", /^space-/],
  ["Control sizes and density", "控件尺寸与密度", /^(control-height|density-)/],
  [
    "Appearance and borders",
    "外观与边框",
    /^(appearance|surface|border|blur|canvas|control|field)-/,
  ],
  ["Corners and elevation", "圆角与阴影", /^(radius|shadow)-/],
  ["Motion", "动效", /^(motion|ease)-/],
  ["Stacking order", "层级", /^z-/],
  ["Workbench", "工作台", /^workbench-/],
];

const overrides = {
  dark: ["Dark mode", "深色模式"],
  compact: ["Compact density", "紧凑密度"],
  spacious: ["Spacious density", "宽松密度"],
  flat: ["Flat appearance", "平面外观"],
  frosted: ["Frosted appearance", "磨砂外观"],
  reducedTransparency: [
    "Reduced transparency with frosted surfaces",
    "磨砂外观下减少透明度",
  ],
  reducedMotion: ["Reduced motion", "减少动效"],
};

function table(values, chinese) {
  const rows = Object.entries(values).map(
    ([name, value]) => "| `" + name + "` | `" + value + "` |",
  );
  return [
    chinese ? "| CSS 变量 | 声明值 |" : "| CSS variable | Declared value |",
    "| --- | --- |",
    ...rows,
  ].join("\n");
}

export function tokenDocs(tokens, chinese = false) {
  const lang = chinese ? 1 : 0;
  const pages = [
    chinese ? "# 设计令牌参考" : "# Design token reference",
    chinese
      ? "本页由 `theme/src/tokens.ts` 自动生成。应用先导入 `@iquji-community/web-theme/tokens.css`，再加载组件样式和品牌覆盖。工具可读取 `@iquji-community/web-theme/tokens.json`，或从 `@iquji-community/web-theme/tokens` 导入 `IQUJI_TOKENS` 和 `IqujiTokenName`。"
      : "Generated from `theme/src/tokens.ts`. Load `@iquji-community/web-theme/tokens.css` before component styles and brand overrides. Tools can read `@iquji-community/web-theme/tokens.json` or import `IQUJI_TOKENS` and the `IqujiTokenName` type from `@iquji-community/web-theme/tokens`.",
    chinese
      ? "下表列出浅色、标准密度、基础外观的默认值。声明值保留了变量引用关系。调整品牌时，将主操作色与文字对比色一起验证，正文对比度至少为 4.5:1，焦点环与相邻背景至少为 3:1。"
      : "The defaults use light mode, standard density and the base appearance. Values preserve CSS references. When customizing a brand, check primary actions with their text color. Aim for at least 4.5:1 for body text and 3:1 for focus rings against adjacent surfaces.",
  ];
  const groups = families.map(() => ({}));
  for (const [name, value] of Object.entries(tokens.light)) {
    const index = families.findIndex(([, , pattern]) =>
      pattern.test(name.slice("--iquji-".length)),
    );
    if (index === -1)
      throw new Error("Missing documentation family for " + name);
    groups[index][name] = value;
  }
  families.forEach((family, index) => {
    if (Object.keys(groups[index]).length)
      pages.push("## " + family[lang], table(groups[index], chinese));
  });
  pages.push(
    chinese ? "## 模式与偏好覆盖" : "## Mode and preference overrides",
    chinese
      ? "下面只列出各模式重新声明的变量。明暗、密度与外观可以独立组合。在 `IqujiThemeScope` 容器上设置覆盖，别名会在该容器内重新计算。平面和磨砂预设需要导入对应的可选外观样式。"
      : "Each table lists only the declarations changed by that setting. Combine color mode, density and appearance independently. Set overrides on an `IqujiThemeScope` host to resolve aliases within that scope. The flat and frosted presets require the corresponding optional appearance stylesheets.",
  );
  pages.push(
    chinese ? "### 风格预设" : "### Style presets",
    chinese
      ? "在 `IqujiThemeProvider` 或 `IqujiThemeScope` 上设置 `preset`。未指定时根主题使用 `iquji`。每种风格的明暗覆盖分别见 `IQUJI_TOKENS.presets[id].light` 和 `.dark`。"
      : "Set `preset` on `IqujiThemeProvider` or `IqujiThemeScope`. The root defaults to `iquji`. Inspect the light and dark overrides at `IQUJI_TOKENS.presets[id].light` and `.dark`.",
    [
      chinese ? "| 风格 | 标识 | 主操作色 |" : "| Style | ID | Primary action |",
      "| --- | --- | --- |",
      ...Object.entries(tokens.presets).map(([id, entry]) =>
        "| " + entry[chinese ? "zh" : "en"] + " | `" + id + "` | `" + entry.color + "` |"),
    ].join("\n"),
  );
  for (const [key, values] of Object.entries(tokens)) {
    if (key === "presets") continue;
    if (key === "light") continue;
    pages.push(
      "### " + overrides[key][lang] + " (`" + key + "`)",
      table(values, chinese),
    );
  }
  return pages.join("\n\n") + "\n";
}
