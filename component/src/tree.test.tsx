import { afterEach, expect, test } from "bun:test";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { IqujiTree, IqujiTreeList, type IqujiTreeProps } from "./index.js";
import { IqujiDataTable, IqujiTreeTable } from "./data-table.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
type Item = { name: string; children?: Item[]; disabled?: boolean };
const props: IqujiTreeProps<Item> = {
  label: "Documents",
  items: [
    {
      name: "Books",
      children: [
        { name: "Locked", disabled: true },
        { name: "Zine" },
        { name: "Essay" },
      ],
    },
    { name: "Articles", children: [{ name: "News" }] },
  ],
  getId: (item) => item.name,
  getLabel: (item) => item.name,
  getChildren: (item) => item.children,
  isDisabled: (item) => !!item.disabled,
  searchLabel: "Search",
};

let root: Root | undefined;
afterEach(async () => {
  await act(async () => root?.unmount());
  document.body.replaceChildren();
  root = undefined;
});
async function render(view: ReactNode) {
  if (!root)
    root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () => root?.render(view));
}
function get(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Missing ${selector}`);
  return element;
}
const active = () => document.activeElement?.textContent;
const press = (key: string) =>
  act(async () => {
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key, cancelable: true }),
    );
  });
const click = (selector: string) => act(async () => get(selector).click());

test.each([
  "table",
  "treegrid",
] as const)("%s 不拦截行内编辑、嵌套控件、组合输入和宿主快捷键", async (kind) => {
  const actions: string[] = [];
  const activate = (item: Item) => actions.push(item.name);
  const columns = [
    { accessorKey: "name", header: "名称" },
    {
      id: "edit",
      cell: () => (
        <>
          <div contentEditable suppressContentEditableWarning>
            草稿
          </div>
          <span role="switch" aria-checked="false" tabIndex={0}>
            提醒
          </span>
          <label>
            <input type="checkbox" />
            置顶
          </label>
        </>
      ),
    },
  ];
  await render(
    kind === "table" ? (
      <IqujiDataTable
        label="文档"
        columns={columns}
        data={[...props.items]}
        onRowClick={activate}
      />
    ) : (
      <IqujiTreeTable {...props} columns={columns} onActivate={activate} />
    ),
  );
  for (const selector of ["[contenteditable]", "[role=switch]", "label"]) {
    await click(selector);
    await act(async () => get(selector).focus());
    await press(" ");
  }
  const row = get("tbody tr");
  await act(async () => {
    row.focus();
    for (const options of [{ isComposing: true }, { ctrlKey: true }]) {
      row.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          bubbles: true,
          ...options,
        }),
      );
    }
  });
  expect(actions).toEqual([]);
  await press("Enter");
  await click("tbody td");
  expect(actions).toEqual(["Books", "Books"]);
});

test("Tree keyboard skips disabled rows, expands and selects separately", async () => {
  await render(<IqujiTree {...props} />);
  await act(async () => get('[role="treeitem"]').focus());
  await press("ArrowRight");
  expect(active()).toBe("Books");
  await press("ArrowRight");
  expect(active()).toBe("Zine");
  await press(" ");
  expect(get('[aria-selected="true"]').textContent).toBe("Zine");
  await press("ArrowDown");
  await press("Enter");
  expect(get('[aria-selected="true"]').textContent).toBe("Essay");
  await press("ArrowLeft");
  expect(active()).toBe("Books");
  await press("ArrowLeft");
  expect(document.body.textContent).not.toContain("Essay");
  await press("End");
  expect(active()).toBe("Articles");
  await press("Home");
  expect(active()).toBe("Books");
  await click("[data-tree-toggle]");
  await click('[aria-disabled="true"]');
  expect(get('[aria-selected="true"]').textContent).toBe("Essay");
});

test("Tree search reveals only matching paths and leaves the original expansion intact", async () => {
  const expansions: string[][] = [];
  const view = (search: string) => (
    <IqujiTree
      {...props}
      defaultExpandedIds={["Books"]}
      search={search}
      onExpandedIdsChange={(ids) => expansions.push(ids)}
    />
  );
  await render(view("NEWS"));
  expect(document.body.textContent).toBe("ArticlesNews");
  expect(get('[aria-level="2"]').getAttribute("aria-posinset")).toBe("1");
  expect(get('[aria-level="2"]').getAttribute("aria-setsize")).toBe("1");
  await click("[data-tree-toggle]");
  expect(document.body.textContent).toBe("Articles");
  await render(view("xyz"));
  expect(get('[role="status"]').textContent).toBe("没有匹配项");
  expect(get("input").getAttribute("aria-label")).toBe("Search");
  await render(view(""));
  expect(document.body.textContent).toBe("BooksLockedZineEssayArticles");
  expect(expansions).toEqual([]);
});

test("Controlled tree returns focus to parent or nearest sibling on external collapse or removal", async () => {
  const expansions: string[][] = [];
  const view = (expandedIds: string[]) => (
    <IqujiTree
      {...props}
      expandedIds={expandedIds}
      onExpandedIdsChange={(ids) => expansions.push(ids)}
    />
  );
  await render(view(["Books"]));
  await click("[data-tree-toggle]");
  expect(expansions).toEqual([[]]);
  await click('[aria-level="2"][aria-posinset="2"]');
  expect(active()).toBe("Zine");
  await render(view([]));
  expect(active()).toBe("Books");
  await render(<IqujiTree {...props} items={props.items.slice(1)} />);
  expect(active()).toBe("Articles");
});

test("Tree list handles independent checkboxes and keyboard-usable row actions", async () => {
  let calls = 0;
  const selections: string[][] = [];
  await render(
    <IqujiTreeList
      {...props}
      defaultExpandedIds={["Articles"]}
      showCheckboxes
      selectionMode="multiple"
      onSelectedIdsChange={(ids) => selections.push(ids)}
      renderDescription={(item) => item.name + " note"}
      renderMeta={() => "Draft"}
      renderActions={() => (
        <button type="button" onClick={() => calls++}>
          Edit
        </button>
      )}
    />,
  );
  await click('[aria-expanded="true"] [data-tree-check]');
  await click('[aria-level="2"] [data-tree-check]');
  await click('[aria-level="2"] button');
  expect(calls).toBe(1);
  expect(selections).toEqual([["Articles"], ["Articles", "News"]]);
  expect(document.querySelectorAll('[aria-checked="true"]')).toHaveLength(2);
  expect(document.body.textContent).toContain("News noteDraft");
  await click('[aria-expanded="true"] [data-tree-check]');
  expect(get('[aria-checked="true"]').textContent).toContain("News");
});

test("Controlled selection cannot drift and shortcut keys stay inside actions", async () => {
  const selections: string[][] = [];
  await render(
    <IqujiTree
      {...props}
      selectedIds={["Books"]}
      onSelectedIdsChange={(ids) => selections.push(ids)}
      renderActions={() => <button type="button">Open</button>}
    />,
  );
  await click('[aria-posinset="2"]');
  await act(async () => get('[aria-posinset="2"] button').focus());
  await press("ArrowUp");
  expect(active()).toBe("Open");
  expect(selections).toEqual([["Articles"]]);
  expect(get('[aria-selected="true"]').textContent).toContain("Books");
});

test("Tree table sorts siblings within their parent and supports row and cell keyboard navigation", async () => {
  await render(
    <IqujiTreeTable
      {...props}
      defaultExpandedIds={["Articles", "Books"]}
      columns={[
        { accessorKey: "name", header: "Name" },
        { header: "Length", accessorFn: (item) => item.name.length },
      ]}
    />,
  );
  await click("th button");
  expect(get("th").getAttribute("aria-sort")).toBe("ascending");
  expect(
    [...document.querySelectorAll("tbody tr td:first-child")].map(
      (e) => e.textContent,
    ),
  ).toEqual(["Articles", "News", "Books", "Essay", "Locked", "Zine"]);
  await act(async () => get("[role=treegrid] tbody tr").focus());
  await press("ArrowRight");
  expect(active()).toBe("Articles");
  await press("ArrowRight");
  expect(active()).toBe("8");
  await press("ArrowDown");
  expect(active()).toBe("4");
  await press("Escape");
  expect(active()).toBe("News4");
  await press("ArrowLeft");
  expect(active()).toBe("Articles8");
  await press("ArrowLeft");
  expect(document.body.textContent).not.toContain("News");
});

test("Tree variants render async states on the server and retain filters", () => {
  for (const state of [
    "loading",
    "refreshing",
    "ready",
    "error",
    "empty",
  ] as const) {
    const options = {
      ...props,
      state,
      error: <button type="button">Retry</button>,
      emptyTitle: "Empty",
      loadingLabel: "Loading",
    };
    for (const view of [
      <IqujiTree {...options} />,
      <IqujiTreeList {...options} />,
      <IqujiTreeTable
        {...options}
        columns={[{ accessorKey: "name", header: "Name" }]}
      />,
    ]) {
      const html = renderToStaticMarkup(view);
      expect(html).toContain('type="search"');
      expect(html).toContain(
        {
          loading: "Loading",
          refreshing: "Books",
          ready: "Books",
          error: "Retry",
          empty: "Empty",
        }[state],
      );
      expect(html).toContain(
        `aria-busy="${state === "loading" || state === "refreshing"}"`,
      );
    }
  }
});
