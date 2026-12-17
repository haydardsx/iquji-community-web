import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { type IqujiDataTableColumn, IqujiDataTable } from "./data-table.js";

type Row = { id: string; name: string; action: string };
const columns: IqujiDataTableColumn<Row>[] = [
  { accessorKey: "id", header: "ID" },
  { accessorKey: "name", header: "名称" },
  { accessorKey: "action", header: "操作" },
];

test("renders table rows when data is provided", () => {
  const html = renderToStaticMarkup(
    <IqujiDataTable
      columns={columns}
      data={[{ id: "1", name: "示例行", action: "编辑" }]}
      label="示例表"
    />,
  );
  expect(html).toContain("<table");
  expect(html).toContain("示例行");
});

test("renders empty state when data is empty", () => {
  const html = renderToStaticMarkup(
    <IqujiDataTable
      columns={columns}
      data={[]}
      emptyTitle="暂无记录"
      label="示例表"
    />,
  );
  expect(html).not.toContain("<table");
  expect(html).toContain("暂无记录");
});

test("supports pinning first and last columns", () => {
  const html = renderToStaticMarkup(
    <IqujiDataTable
      columns={columns}
      data={[{ id: "1", name: "示例行", action: "编辑" }]}
      label="固定列示例"
      pinFirstColumn
      pinLastColumn
    />,
  );
  expect(html).toContain("is-pinned-left");
  expect(html).toContain("is-pinned-right");
});

test("filter controls survive initial load, refresh, errors and no matches", () => {
  for (const state of ["loading", "refreshing", "empty", "error", "ready"] as const) {
    const rows = state === "refreshing" || state === "ready" ? [{id:"1",name:"Draft",action:"Open"}] : [];
    const html = renderToStaticMarkup(<IqujiDataTable label="Documents" columns={columns} data={rows} state={state}
      toolbar={<button type="button">Reset filters</button>} error="Retry"
      emptyTitle="No matches" loadingLabel="Loading"/>);
    expect(html).toContain("Reset filters");
    expect(html).toContain(`aria-busy="${state === "loading" || state === "refreshing"}"`);
    expect(html).toContain(({loading:"Loading",refreshing:"Draft",empty:"No matches",error:"Retry",ready:"Draft"})[state]);
  }
});
