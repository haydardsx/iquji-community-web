import type { ComponentPreviewId } from "./catalog";

// Only the example body is authored here. Imports are resolved from the same
// public API snapshot that supplies each page's reference section.
const choices =
  '[{ label: "Draft", value: "draft" }, { label: "Final", value: "final" }]';
const nav =
  '<IqujiSettingsNav label="Settings" groups={[{ key: "docs", items: [{ key: "edit", label: "Editing", href: "#edit" }] }]} />';
const tree = `label="Documents" items={items}
      getId={item => item.title} getLabel={item => item.title}
      getChildren={item => item.children}`;
const treeItems = `type Item = { title: string; children?: Item[] };
const items: Item[] = [{ title: "Notes", children: [{ title: "Draft" }] }];`;
const open = "const [open, setOpen] = useState(false);";
const nullable = "const [value, setValue] = useState<string | null>(null);";
const selection = 'const [value, setValue] = useState("draft");';
const update = "open={open} onOpenChange={setOpen}";
const trigger = "<button onClick={() => setOpen(true)}>Open</button>";
function modal(content: string, setup = open): [string, string] {
  return [`<>\n  ${trigger}\n  ${content}\n</>`, setup];
}

type Snippet = string | [jsx: string, setup: string, shared?: string];
const snippets: Record<ComponentPreviewId, Snippet> = {
  button: [
    "<IqujiButton onClick={() => setCount(count + 1)}>Add ({count})</IqujiButton>",
    "const [count, setCount] = useState(0);",
  ],
  "icon-button": [
    '<><IqujiIconButton label="Add" icon="+" onClick={() => setCount(count + 1)} /><output>{count}</output></>',
    "const [count, setCount] = useState(0);",
  ],
  "button-link": '<IqujiButtonLink href="#api">Read the API</IqujiButtonLink>',
  panel: "<IqujiPanel header={<h2>Drafts</h2>}>Two documents</IqujiPanel>",
  "empty-state":
    '<IqujiEmptyState title="No matches" action={<a href="?">Clear filters</a>} />',
  "loading-state": '<IqujiLoadingState label="Loading documents…" />',
  "app-shell": `<IqujiAppShell brand="Notes" navigationLabel="Sections"
  navigation={[{ id: "docs", label: "Documents", href: "#docs" }]}
  header={<h1>Library</h1>}>
  <section id="docs">Documents</section>
</IqujiAppShell>`,
  field:
    '<IqujiField label="Title" required><IqujiInput name="title" /></IqujiField>',
  input: '<label>Title <IqujiInput name="title" required /></label>',
  textarea: '<label>Notes <IqujiTextarea name="notes" rows={4} /></label>',
  select: `<IqujiSelect aria-label="Status" name="status" defaultValue="draft"
  options={${choices}} />`,
  "multi-select": [
    `<IqujiMultiSelect label="Status" value={value} onChange={setValue}
  searchable searchLabel="Filter" options={${choices}} />`,
    "const [value, setValue] = useState<string[]>([]);",
  ],
  checkbox: '<IqujiCheckbox label="Include notes" name="notes" />',
  radio: `<fieldset>
  <legend>Status</legend>
  <IqujiRadio name="status" value="draft" label="Draft" defaultChecked />
  <IqujiRadio name="status" value="final" label="Final" />
</fieldset>`,
  switch: '<IqujiSwitch label="Auto-save" defaultChecked />',
  "segmented-control": [
    `<IqujiSegmentedControl label="Status" value={value} onChange={setValue}
  options={${choices}} />`,
    selection,
  ],
  calendar: '<IqujiCalendar defaultValue="2026-04-12" min="2026-04-01" />',
  "date-picker":
    '<IqujiField label="Due date"><IqujiDatePicker name="due" required /></IqujiField>',
  "color-picker": [
    `<IqujiColorPicker value={value} onChange={setValue}
  presets={[{ label: "Red", value: "#8c1c21" }]}
  label="Color" defaultLabel="Default" customLabel="Custom"
  hexLabel="Hex" applyLabel="Apply" cancelLabel="Cancel" />`,
    nullable,
  ],
  "emoji-picker": [
    `<IqujiEmojiPicker value={value} onChange={setValue}
  options={[{ label: "Book", value: "📖" }]} label="Symbol"
  searchLabel="Search" emptyLabel="No matches" clearLabel="Clear" />`,
    nullable,
  ],
  "data-table": `<IqujiDataTable label="Documents" data={[{ title: "Notes" }]}
  columns={[{ accessorKey: "title", header: "Title" }]} />`,
  tabs: [
    `<>
  <IqujiTabs label="Status" value={value} onChange={setValue}
    panelId="status" tabs={${choices}} />
  <div role="tabpanel" id="status">{value}</div>
</>`,
    selection,
  ],
  pagination: [
    `<IqujiPagination label="Pages" page={page} pageSize={10} total={42}
  previousLabel="Previous" nextLabel="Next" onPageChange={setPage} />`,
    "const [page, setPage] = useState(1);",
  ],
  "form-steps": [
    `<IqujiFormSteps label="Steps" value={value} onChange={setValue}
  steps={[{ id: "draft", label: "Draft" }, { id: "review", label: "Review" }]} />`,
    selection,
  ],
  "settings-nav": nav,
  badge: '<IqujiBadge tone="success">Ready</IqujiBadge>',
  tag: [
    "<IqujiTag interactive selected={selected} onSelectedChange={setSelected}>Drafts</IqujiTag>",
    "const [selected, setSelected] = useState(false);",
  ],
  alert:
    '<IqujiAlert tone="warning" title="Offline">Changes are local.</IqujiAlert>',
  notification: [
    '<IqujiNotificationProvider closeLabel="Dismiss"><Save /></IqujiNotificationProvider>',
    "",
    `function Save() {
  const notice = useIqujiNotification();
  return <button onClick={() => notice.open({ title: "Saved" })}>Save</button>;
}`,
  ],
  "progress-bar":
    '<IqujiProgressBar label="Uploading" value={3} max={5} showValue />',
  timeline: `<IqujiTimeline label="History"
  items={[{ id: "1", title: "Saved", timestamp: "09:30" }]} />`,
  skeleton: '<IqujiSkeleton shape="line" width="60%" />',
  "async-state-frame":
    '<IqujiAsyncStateFrame state="refreshing" refreshLabel="Updating">Draft</IqujiAsyncStateFrame>',
  "log-viewer":
    '<IqujiLogViewer label="Activity" logs={["Ready", "Saved"]} showLineNumbers />',
  tooltip:
    '<IqujiTooltip content="Save a local copy"><button>Save</button></IqujiTooltip>',
  popover:
    "<IqujiPopover trigger={<button>Details</button>}>Two drafts</IqujiPopover>",
  tour: [
    `<>
  <button id="start" onClick={() => setOpen(true)}>Start tour</button>
  <IqujiTour open={open} closeLabel="Close" onClose={() => setOpen(false)}
    step={{ id: "intro", title: "Guide", description: "Restart here.",
      target: () => document.getElementById("start") }} />
</>`,
    open,
  ],
  "dropdown-menu": [
    `<IqujiDropdownMenu trigger={<button>{value}</button>}
  items={[{ key: "final", label: "Finish", onSelect: () => setValue("final") }]} />`,
    selection,
  ],
  dialog: modal(
    `<IqujiDialog ${update} title="Details" closeLabel="Close">Notes</IqujiDialog>`,
  ),
  drawer: modal(
    `<IqujiDrawer ${update} title="Details" closeLabel="Close">Notes</IqujiDrawer>`,
  ),
  "confirm-dialog": modal(`<IqujiConfirmDialog ${update} title="Discard draft?"
    confirmLabel="Discard" cancelLabel="Cancel" onConfirm={() => setOpen(false)} />`),
  "form-dialog": modal(
    `<IqujiFormDialog ${update} title="Edit" closeLabel="Close"
    expanded={expanded} onExpandedChange={setExpanded}
    expandLabel="Expand" collapseLabel="Collapse">
    <label>Title <input name="title" /></label>
  </IqujiFormDialog>`,
    `${open}\nconst [expanded, setExpanded] = useState(false);`,
  ),
  "search-dialog":
    modal(`<IqujiSearchDialog ${update} title="Find" closeLabel="Close"
    groups={[{ id: "docs", label: "Docs", items: [{ id: "1", title: "Notes" }] }]}
    placeholder="Title" emptyLabel="No results" onSelect={() => setOpen(false)} />`),
  "overlay-scope": [
    `<div ref={host}>
  <IqujiOverlayScopeProvider container={host}>
    <IqujiPopover trigger={<button>Show</button>}>Local</IqujiPopover>
  </IqujiOverlayScopeProvider>
</div>`,
    "const host = useRef<HTMLDivElement>(null);",
  ],
  "page-header":
    '<IqujiPageHeader title="Library" eyebrow="Documents" description="Shared notes" />',
  "table-frame": `<IqujiTableFrame label="Documents" toolbar="One result">
  <table><tbody><tr><th scope="row">Title</th><td>Notes</td></tr></tbody></table>
</IqujiTableFrame>`,
  "scroll-area":
    '<IqujiScrollArea label="Notes" maxHeight={100}><p>{"Notes ".repeat(200)}</p></IqujiScrollArea>',
  "split-view": `<div style={{ height: 360 }}>
  <IqujiSplitView labels={{}} navigation="Documents" primary="Draft" secondary="Notes" />
</div>`,
  "settings-layout": `<IqujiSettingsLayout navigation={${nav}}>
  <h2 id="edit">Editing</h2>
</IqujiSettingsLayout>`,
  "settings-content":
    '<IqujiSettingsContent title="Editing"><IqujiSettingsSwitchRow label="Auto-save" /></IqujiSettingsContent>',
  "settings-section":
    '<IqujiSettingsSection title="Files"><IqujiSettingsSwitchRow label="Auto-save" /></IqujiSettingsSection>',
  "settings-row":
    '<IqujiSettingsRow label="Title" htmlFor="title" control={<input id="title" />} />',
  "settings-switch-row":
    '<IqujiSettingsSwitchRow label="Auto-save" defaultChecked />',
  "settings-select-row": `<IqujiSettingsSelectRow label="Status" defaultValue="draft"
  options={${choices}} />`,
  "settings-action-row":
    '<IqujiSettingsActionRow label="Help" action={<a href="#api">Read the API</a>} />',
  "workbench-shell": `<div style={{ height: 360 }}>
  <IqujiWorkbenchShell heightMode="container" toolbar="Documents" statusBar="Saved">
    Draft
  </IqujiWorkbenchShell>
</div>`,
  "window-title-bar":
    "<IqujiWindowTitleBar windowControlsSpace={80}>Notes</IqujiWindowTitleBar>",
  "document-tabs": `<IqujiDocumentTabs label="Documents" tabs={[
  { id: "1", label: "Draft", content: "Notes" },
  { id: "2", label: "Review", content: "Comments" }
]} />`,
  workbench: `<div style={{ height: 360 }}>
  <IqujiWorkbench labels={{}} heightMode="container" primary="Draft"
    navigation="Documents" secondary={{ kind: "content", content: "Notes" }} />
</div>`,
  "new-tab-page": [
    `<IqujiNewTabPage heading={value} onSelect={setValue}
  items={[{ id: "Note", label: "New note" }]} />`,
    selection,
  ],
  "navigation-rail": `<IqujiNavigationRail label="Sections"
  items={[{ id: "docs", label: "Docs", icon: "D", href: "#docs" }]} />`,
  "account-card":
    '<IqujiAccountCard name="Alex" secondary="Editor" sections={[]} />',
  "account-popover":
    '<IqujiAccountPopover triggerLabel="Account" card={{ name: "Alex", sections: [] }} />',
  "editor-presets": [
    `<IqujiTextEditor preset="markdown" ariaLabel="Notes"
  value={value} onChange={setValue}
  labels={{ edit: "Edit", preview: "Preview", format: "Format", invalid: "Invalid" }} />`,
    'const [value, setValue] = useState("# Draft");',
  ],
  "i18n-provider": [
    `<IqujiLocaleProvider catalogs={{ "en-US": { save: "Save" }, "zh-CN": { save: "保存" } }}
  initialLocale="en-US">
  <Save />
</IqujiLocaleProvider>`,
    "",
    `function Save() {
  const { translate } = useIqujiLocale();
  return <button>{translate("save")}</button>;
}`,
  ],
  "icons-gallery":
    '<IqujiIcon name="check" decorative={false} label="Complete" />',
  "motion-provider": `<IqujiMotionProvider>
  <IqujiMotion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Ready</IqujiMotion.div>
</IqujiMotionProvider>`,
  "network-transport": [
    `<button onClick={async () => setStatus((await request("/")).status)}>
  Check ({status})
</button>`,
    "const [status, setStatus] = useState(0);",
    `const request = createIqujiHttpTransport({
  fetchImplementation: async () => new Response("Ready")
});`,
  ],
  terminal: [
    'failed ? <p role="alert">Unavailable</p> : <IqujiTerminal label="Echo" connect={echo} onError={() => setFailed(true)} />',
    "const [failed, setFailed] = useState(false);",
    `const echo: IqujiTerminalConnection = surface =>
  surface.onData(bytes => surface.write(bytes));`,
  ],
  "terminal-connection": [
    `<>
  <button onClick={() => setRunning(!running)}>{running ? "Stop" : "Start"}</button>
  {running && <IqujiTerminal label="Local echo" connect={connect}
    onError={() => setRunning(false)} />}
</>`,
    "const [running, setRunning] = useState(false);",
    `const connect: IqujiTerminalConnection = surface => {
  const stop = surface.onData(bytes => surface.write(bytes));
  const fit = surface.onResize(({ cols, rows }) =>
    surface.write(new TextEncoder().encode(String(cols) + " × " + rows)));
  return () => { stop(); fit(); };
};`,
  ],
  "query-client": "<IqujiQueryProvider><p>Documents</p></IqujiQueryProvider>",
  "theme-preferences":
    '<IqujiThemeScope defaultMode="dark" density="compact"><IqujiButton>Save</IqujiButton></IqujiThemeScope>',
  "theme-appearance": `<IqujiThemeScope style={{ "--iquji-radius-control": "12px",
    "--iquji-control-shadow": "0 3px 8px #182e4b24" } as React.CSSProperties}>
  <IqujiButton>Save</IqujiButton>
</IqujiThemeScope>`,
  tree: [`<IqujiTree ${tree} />`, "", treeItems],
  "tree-list": [
    `<IqujiTreeList ${tree}
      renderMeta={item => item.children?.length} />`,
    "",
    treeItems,
  ],
  "tree-table": [
    `<IqujiTreeTable ${tree}
      columns={[{ accessorKey: "title", header: "Title" }]} />`,
    "",
    treeItems,
  ],
};

export function minimalExample(
  id: ComponentPreviewId,
  moduleOf: (symbol: string) => string,
) {
  const snippet = snippets[id];
  const [jsx, setup, shared] =
    typeof snippet === "string" ? [snippet] : snippet;
  const code = [
    shared,
    `export default function Example() {
${
  setup
    ? setup
        .split("\n")
        .map((line) => `  ${line}\n`)
        .join("")
    : ""
}  return (
${jsx
  .split("\n")
  .map((line) => `    ${line}`)
  .join("\n")}
  );
}`,
  ]
    .filter(Boolean)
    .join("\n\n");
  const imports = new Map<string, Set<string>>();
  for (const match of code.matchAll(
    /\b(?:(?:create|use)?Iquji\w+|useState|useRef)\b/gu,
  )) {
    const symbol = match[0];
    const from =
      symbol === "useState" || symbol === "useRef" ? "react" : moduleOf(symbol);
    const names = imports.get(from) ?? new Set();
    names.add(symbol === "IqujiTerminalConnection" ? `type ${symbol}` : symbol);
    imports.set(from, names);
  }
  const css = [];
  for (const [name, file] of [
    ["theme", "tokens.css"],
    ["component", "styles.css"],
    ["editor", "styles.css"],
    ["terminal", "styles.css"],
  ] as const) {
    if (
      name === "theme"
        ? Array.from(imports.keys()).some((key) =>
            /web-(theme|component|editor|terminal)/u.test(key),
          )
        : Array.from(imports.keys()).some((key) =>
            key.startsWith(`@iquji-community/web-${name}`),
          )
    ) {
      css.push(`import "@iquji-community/web-${name}/${file}";`);
    }
  }

  return [
    ...css,
    ...Array.from(
      imports,
      ([module, names]) =>
        `import { ${Array.from(names).join(", ")} } from "${module}";`,
    ),
    "",
    code,
  ].join("\n");
}
