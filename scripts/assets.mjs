import { readFileSync } from "node:fs";
import { packageName } from "./package.mjs";

const renamed = JSON.parse(
  readFileSync(new URL("./migrations.json", import.meta.url)),
);
const responsibilities = {
  icons: "Render named and decorative icons",
  theme: "Resolve and scope color mode, density and first paint",
  motion: "Coordinate transitions with reduced motion",
  editor: "Compose layout and a selected editing engine",
  terminal: "Render byte streams and adapt connections",
  network: "Transport HTTP requests and typed JSON",
  i18n: "Resolve languages and interpolate catalog messages",
  query: "Scope query clients and retry decisions",
  patterns: "Compose controls for a reusable task",
  layouts: "Organize persistent application regions",
  workbench: "Preserve pane preferences, focus and document selection",
  window: "Present host window decorations",
  "data-table": "Keep filtering and feedback available across row states",
  "log-viewer": "Parse and present structured diagnostic lines",
  actions: "Trigger actions or navigate with accessible labels",
  forms: "Capture input and expose validation and submission state",
  feedback: "Present status, progress and recovery",
  overlays: "Manage transient and modal interactions",
  navigation: "Select destinations and views",
  "data-display": "Present and scroll structured content",
  internal: "Provide an explicit interaction scope",
};
const reasons = {
  Merge: "Use one state vocabulary and one implementation",
  Rename: "Use the public Iquji namespace",
  Move: "Allow the feature to load independently",
  Redesign: "Separate application decisions from presentation and lifecycle",
  Keep: "Retain the established public contract",
};
function domain(id, item) {
  if (id !== "component") return id;
  if (item.entry !== ".") return item.entry.slice(2);
  return item.sourcePath.split("/")[2].split(".")[0];
}
const label = (id, item) =>
  packageName(id) + item.entry.slice(1) + "#" + item.name;
export function assets(old, api) {
  const existing = Object.entries(old).flatMap(([id, items]) =>
    items.map((item) => {
      const currentName = item.name;
      const targetName = renamed[currentName] ?? currentName;
      const dest =
        id === "network" && /Terminal/.test(targetName) ? "terminal" : id;
      const next = api[dest].find((x) => x.name === targetName);
      if (!next) throw new Error("Missing migration for " + currentName);
      const moved = dest !== id || next.entry !== item.entry;
      const merge =
        /^StatusBadge|^Iquji(PageHeading|TimelineTone|ProgressTone|WorkbenchDisplayMode|WorkbenchSurfaceMode)/.test(
          currentName,
        );
      const redesign =
        /DesktopWorkbench|DesktopLeadingTab|WorkbenchLayout|TerminalConnection|MultiSelect|CalendarProps|DatePickerProps/.test(
          currentName,
        );
      const action = redesign
        ? "Redesign"
        : merge
          ? "Merge"
          : currentName !== targetName
            ? "Rename"
            : moved
              ? "Move"
              : "Keep";
      const targetCategory = domain(dest, next);
      const problems = {
        Redesign: "Mixed state or lifecycle responsibilities",
        Merge: "Duplicate semantics",
        Rename: "Inconsistent public names",
        Move: "Coupled entry points",
        Keep: null,
      };
      return {
        currentName,
        sourcePath: item.sourcePath,
        package: packageName(id),
        responsibility:
          responsibilities[targetCategory] ?? "Provide " + targetName,
        dependencies: item.dependencies,
        publicApi: label(id, item),
        currentCategory: item.category,
        problems: problems[action],
        targetCategory,
        targetName,
        targetApi: label(dest, next),
        action,
        reason: reasons[action],
        targetSource: next.sourcePath,
      };
    }),
  );
  const migrated = new Set(existing.map(row=>row.targetApi));
  const additions = Object.entries(api).flatMap(([id,items])=>
    items.filter(item=>!migrated.has(label(id,item))).map(item=>{
      const targetCategory=domain(id,item);
      const responsibility = item.name.startsWith("IqujiTree")
        ? "Browse, select and search hierarchical data"
        : responsibilities[targetCategory] ?? "Provide " + item.name;
      return {
        currentName:item.name, sourcePath:item.sourcePath, package:packageName(id),
        responsibility, dependencies:item.dependencies, publicApi:label(id,item),
        currentCategory:item.category, problems:null, targetCategory,
        targetName:item.name, targetApi:label(id,item), action:"Add",
        reason: item.sourcePath === "theme/src/preset-ids.ts"
          ? "New public API in 1.1.0"
          : "New public API in 1.0.0",
        targetSource:item.sourcePath,
      };
    })
  );
  return [...existing,...additions];
}
export function migrationTable(rows) {
  return rows
    .filter(
      (row) => row.publicApi !== row.targetApi || row.action === "Redesign",
    )
    .map(
      ({ publicApi, targetApi, action }) =>
        "| `" +
        publicApi.replace("@iquji-community/web-", "") +
        "` | `" +
        targetApi.replace("@iquji-community/web-", "") +
        "` | " +
        action +
        " |",
    )
    .join("\n");
}
