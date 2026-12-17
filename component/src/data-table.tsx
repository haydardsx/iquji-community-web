import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { type ReactNode } from "react";
import { IqujiIcon } from "@iquji-community/web-icons";
import { type IqujiTreeProps, useTree } from "./navigation/tree-model.js";
import { TreeContent, TreeLabel, TreeSearch } from "./navigation/tree.js";
import { IqujiEmptyState } from "./feedback/states.js";
import { IqujiTableFrame } from "./data-display/layout.js";
import { classNames } from "./utils.js";

export type IqujiDataTableColumn<Row, Value = unknown> = ColumnDef<Row, Value>;
import type { IqujiAsyncState } from "./feedback/feedback.js";
import { IqujiLoadingState } from "./feedback/states.js";

export type IqujiDataTableProps<Row> = {
  label: string;
  columns: ColumnDef<Row, any>[];
  data: Row[];
  busy?: boolean;
  state?: IqujiAsyncState;
  error?: ReactNode;
  loadingLabel?: string;
  emptyTitle?: string;
  emptyBody?: string;
  toolbar?: ReactNode;
  onRowClick?: (row: Row) => void;
  rowKey?: (row: Row) => string;
  className?: string;
  pinFirstColumn?: boolean;
  pinLastColumn?: boolean;
};

export function IqujiDataTable<Row>({
  busy = false,
  columns,
  state,
  error,
  loadingLabel = "正在加载",
  data,
  emptyBody = "当前筛选没有结果。",
  emptyTitle = "暂无数据",
  label,
  toolbar,
  onRowClick,
  rowKey,
  className,
  pinFirstColumn = false,
  pinLastColumn = false,
}: IqujiDataTableProps<Row>) {
  const table = useReactTable<Row>({
    columns,
    data,
    getCoreRowModel: getCoreRowModel(),
    ...(rowKey ? { getRowId: (row) => rowKey(row) } : {}),
  });

  const pending = state ? state === "loading" || state === "refreshing" : busy;
  const empty = state === "empty" || data.length === 0;

  return (
    <IqujiTableFrame
      busy={pending}
      className={className}
      label={label}
      toolbar={toolbar}
    >
      {state === "error" ? (
        <div role="alert">{error ?? "加载失败"}</div>
      ) : state === "loading" || (pending && empty) ? (
        <IqujiLoadingState label={loadingLabel} />
      ) : empty ? (
        <IqujiEmptyState body={emptyBody} title={emptyTitle} />
      ) : (
        <table className="iquji-data-table">
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header, index) => {
                  const isPinnedLeft = pinFirstColumn && index === 0;
                  const isPinnedRight =
                    pinLastColumn && index === headerGroup.headers.length - 1;
                  const pinnedClass = isPinnedLeft
                    ? "is-pinned-left"
                    : isPinnedRight
                      ? "is-pinned-right"
                      : undefined;

                  return (
                    <th
                      className={classNames(pinnedClass)}
                      key={header.id}
                      scope="col"
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr
                data-clickable={onRowClick ? "true" : undefined}
                key={row.id}
                onClick={
                  onRowClick
                    ? (event) => {
                        const target = event.target as HTMLElement | null;
                        if (
                          target?.closest(
                            'button, a, input, select, textarea, [role="button"], [role="menuitem"], [role="option"], [data-no-row-click]',
                          )
                        ) {
                          return;
                        }
                        onRowClick(row.original);
                      }
                    : undefined
                }
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          const target = event.target as HTMLElement | null;
                          if (
                            target?.closest(
                              'button, a, input, select, textarea, [role="button"], [role="menuitem"], [role="option"], [data-no-row-click]',
                            )
                          ) {
                            return;
                          }
                          event.preventDefault();
                          onRowClick(row.original);
                        }
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
              >
                {row.getVisibleCells().map((cell, index) => {
                  const isPinnedLeft = pinFirstColumn && index === 0;
                  const isPinnedRight =
                    pinLastColumn && index === row.getVisibleCells().length - 1;
                  const pinnedClass = isPinnedLeft
                    ? "is-pinned-left"
                    : isPinnedRight
                      ? "is-pinned-right"
                      : undefined;

                  return (
                    <td className={classNames(pinnedClass)} key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </IqujiTableFrame>
  );
}

export type IqujiTreeTableProps<Row> = IqujiTreeProps<Row> &
  Pick<IqujiDataTableProps<Row>, "columns" | "toolbar">;

export function IqujiTreeTable<Row>(props: IqujiTreeTableProps<Row>) {
  const table = useReactTable<Row>({
    data: [...props.items],
    columns: props.columns,
    getRowId: props.getId,
    getSubRows: (item) => Array.from(props.getChildren(item) ?? []),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    enableMultiSort: false,
    autoResetPageIndex: false,
  });
  // TanStack sorts siblings independently. Share the same order with filtering,
  // keyboard navigation and the ARIA positions of the visible rows.
  const { rows, flatRows } = table.getSortedRowModel();
  const sorted = new Map(flatRows.map((row) => [row.id, row]));
  const tree = useTree({
    ...props,
    items: rows.map((row) => row.original),
    getChildren: (item) =>
      sorted.get(props.getId(item))?.subRows.map((child) => child.original),
  });
  const controls =
    props.searchLabel || props.toolbar ? (
      <>
        <TreeSearch options={props} tree={tree} />
        {props.toolbar}
      </>
    ) : undefined;
  return (
    <IqujiTableFrame
      label={props.label}
      busy={tree.busy}
      toolbar={controls}
      className={classNames("iquji-tree-frame", props.className)}
    >
      <TreeContent options={props} tree={tree}>
        <table
          className="iquji-data-table iquji-tree-table"
          role="treegrid"
          aria-label={props.label}
          aria-multiselectable={tree.multiple || undefined}
        >
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted();
                  const content = flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  );
                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      scope="col"
                      aria-sort={
                        direction
                          ? direction === "asc"
                            ? "ascending"
                            : "descending"
                          : undefined
                      }
                    >
                      {!header.isPlaceholder &&
                        (header.column.getCanSort() &&
                        typeof header.column.columnDef.header === "string" ? (
                          <button
                            className="iquji-tree-table__sort"
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {content}
                            <IqujiIcon
                              decorative
                              size={14}
                              name={
                                direction === "desc"
                                  ? "arrow-down"
                                  : direction
                                    ? "arrow-up"
                                    : "arrow-down-up"
                              }
                            />
                          </button>
                        ) : (
                          content
                        ))}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {tree.nodes.map((node) => {
              const cells = sorted.get(node.id)?.getVisibleCells() ?? [];
              return (
                <tr key={node.id} {...tree.rowProps(node, true)}>
                  {cells.map((cell, index) => {
                    const value = flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext(),
                    );
                    const content =
                      index === 0 ? (
                        <TreeLabel node={node} options={props}>
                          {value}
                        </TreeLabel>
                      ) : (
                        value
                      );
                    const actions =
                      index === cells.length - 1 &&
                      !node.disabled &&
                      props.renderActions?.(node.item);
                    return (
                      <td key={cell.id} role="gridcell" tabIndex={-1}>
                        {actions ? (
                          <div className="iquji-tree-table__end">
                            {content}
                            <span data-tree-actions="">{actions}</span>
                          </div>
                        ) : (
                          content
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </TreeContent>
    </IqujiTableFrame>
  );
}
