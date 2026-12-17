import { IqujiIcon } from "@iquji-community/web-icons";
import type { ReactNode } from "react";
import { IqujiLoadingState } from "../feedback/states.js";
import { IqujiInput } from "../forms/forms.js";
import { classNames } from "../utils.js";
import { type IqujiTreeProps, type TreeNode, useTree } from "./tree-model.js";

export type IqujiTreeListProps<Row> = IqujiTreeProps<Row> & {
  renderDescription?: (item: Row) => ReactNode;
  renderMeta?: (item: Row) => ReactNode;
};

type TreeView<Row> = {
  options: IqujiTreeProps<Row>;
  tree: ReturnType<typeof useTree<Row>>;
};

export function TreeSearch<Row>({ options, tree }: TreeView<Row>) {
  if (!options.searchLabel) return null;
  return (
    <IqujiInput
      type="search"
      aria-label={options.searchLabel}
      placeholder={options.searchLabel}
      value={tree.search}
      onChange={(event) => tree.changeSearch(event.currentTarget.value)}
    />
  );
}

export function TreeContent<Row>({
  options,
  tree,
  children,
}: TreeView<Row> & { children: ReactNode }) {
  if (options.state === "error")
    return <div role="alert">{options.error ?? "加载失败"}</div>;
  if (options.state === "loading" || (tree.busy && !tree.nodes.length))
    return <IqujiLoadingState label={options.loadingLabel ?? "正在加载"} />;
  if (options.state === "empty" || !tree.nodes.length)
    return (
      <div className="iquji-tree__message" role="status">
        {tree.search.trim()
          ? (options.noResultsLabel ?? "没有匹配项")
          : (options.emptyTitle ?? "暂无内容")}
      </div>
    );
  return children;
}

export function TreeLabel<Row>({
  options,
  node,
  children,
}: {
  options: IqujiTreeProps<Row>;
  node: TreeNode<Row>;
  children: ReactNode;
}) {
  const icon = options.renderIcon?.(node.item, !!node.expanded);
  return (
    <div
      className="iquji-tree__label"
      style={{
        paddingInlineStart: `min(${node.level - 1} * var(--iquji-space-5), 28%)`,
      }}
    >
      <span
        className="iquji-tree__toggle"
        aria-hidden="true"
        data-tree-toggle={node.expanded === undefined ? undefined : ""}
      >
        {node.expanded !== undefined && (
          <IqujiIcon
            decorative
            name={node.expanded ? "chevron-down" : "chevron-right"}
            size={15}
          />
        )}
      </span>
      {options.showCheckboxes && options.selectionMode !== "none" && (
        <span
          aria-hidden="true"
          className="iquji-tree__check"
          data-tree-check={node.selected}
        >
          {node.selected && <IqujiIcon decorative name="check" size={14} />}
        </span>
      )}
      {icon && (
        <span aria-hidden="true" className="iquji-tree__icon">
          {icon}
        </span>
      )}
      {children}
    </div>
  );
}

function TreeView<Row>({
  options,
  rich,
}: {
  options: IqujiTreeListProps<Row>;
  rich: boolean;
}) {
  const tree = useTree(options);
  return (
    <div
      className={classNames(
        "iquji-tree",
        rich && "iquji-tree--list",
        options.className,
      )}
      aria-busy={tree.busy}
    >
      {options.searchLabel && <TreeSearch options={options} tree={tree} />}
      <TreeContent options={options} tree={tree}>
        <div
          role="tree"
          aria-label={options.label}
          aria-multiselectable={tree.multiple || undefined}
        >
          {tree.nodes.map((node) => {
            const detail = options.renderDescription?.(node.item);
            const meta = options.renderMeta?.(node.item);
            const actions =
              !node.disabled && options.renderActions?.(node.item);
            return (
              <div
                key={node.id}
                className="iquji-tree__row"
                role="treeitem"
                {...tree.rowProps(node)}
              >
                <TreeLabel options={options} node={node}>
                  <span className="iquji-tree__body">
                    <span className="iquji-tree__text">
                      <span className="iquji-tree__name">{node.label}</span>
                      {detail && (
                        <span className="iquji-tree__detail">{detail}</span>
                      )}
                    </span>
                    {meta != null && (
                      <span className="iquji-tree__meta">{meta}</span>
                    )}
                  </span>
                </TreeLabel>
                {actions && <div data-tree-actions="">{actions}</div>}
              </div>
            );
          })}
        </div>
      </TreeContent>
    </div>
  );
}

export function IqujiTree<Row>(props: IqujiTreeProps<Row>) {
  return <TreeView options={props} rich={false} />;
}

export function IqujiTreeList<Row>(props: IqujiTreeListProps<Row>) {
  return <TreeView options={props} rich />;
}
