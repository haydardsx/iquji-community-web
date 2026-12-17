import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { IqujiAsyncState } from "../feedback/feedback.js";

export type IqujiTreeProps<Row> = {
  label: string;
  items: readonly Row[];
  /** IDs must be unique and stable across the whole hierarchy. */
  getId: (item: Row) => string;
  getLabel: (item: Row) => string;
  getChildren: (item: Row) => readonly Row[] | undefined;
  isDisabled?: (item: Row) => boolean;
  selectionMode?: "single" | "multiple" | "none";
  showCheckboxes?: boolean;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  searchLabel?: string;
  search?: string;
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;
  onActivate?: (item: Row) => void;
  renderIcon?: (item: Row, expanded: boolean) => ReactNode;
  renderActions?: (item: Row) => ReactNode;
  className?: string;
  state?: IqujiAsyncState;
  error?: ReactNode;
  emptyTitle?: string;
  noResultsLabel?: string;
  loadingLabel?: string;
};

export type TreeNode<Row> = {
  item: Row;
  id: string;
  label: string;
  parent: TreeNode<Row> | undefined;
  level: number;
  index: number;
  siblings: number;
  disabled: boolean;
  selected: boolean;
  expanded: boolean | undefined;
};

// Filtering builds a separate visible hierarchy. Branches collapsed during a
// search never modify the user's expandedIds or fire onExpandedIdsChange.
function visibleNodes<Row>(
  props: IqujiTreeProps<Row>,
  expanded: Set<string>,
  selected: Set<string>,
  query: string,
  collapsed: ReadonlySet<string>,
) {
  const nodes: TreeNode<Row>[] = [];
  const seen = new Set<string>();
  function visit(items: readonly Row[], parent?: TreeNode<Row>) {
    const siblings: TreeNode<Row>[] = [];
    for (const item of items) {
      const id = props.getId(item);
      if (seen.has(id)) throw new Error("Tree items must have unique IDs");
      seen.add(id);
      const children = props.getChildren(item) ?? [];
      const node: TreeNode<Row> = {
        id,
        item,
        parent,
        label: props.getLabel(item),
        level: (parent?.level ?? 0) + 1,
        index: siblings.length + 1,
        siblings: 0,
        disabled: !!props.isDisabled?.(item),
        selected: selected.has(id),
        expanded: children.length
          ? query
            ? !collapsed.has(id)
            : expanded.has(id)
          : undefined,
      };
      const start = nodes.length;
      nodes.push(node);
      if (children.length && (query || node.expanded)) visit(children, node);
      if (query && nodes.length === start + 1) {
        if (!node.label.toLowerCase().includes(query)) {
          nodes.pop();
          continue;
        }
        node.expanded = undefined;
      }
      if (!node.expanded) nodes.length = start + 1;
      siblings.push(node);
    }
    for (const sibling of siblings) sibling.siblings = siblings.length;
  }
  visit(props.items);
  return nodes;
}

function toggle(ids: ReadonlySet<string>, id: string) {
  const next = new Set(ids);
  if (!next.delete(id)) next.add(id);
  return next;
}

export function useTree<Row>(props: IqujiTreeProps<Row>) {
  const { selectionMode = "single" } = props;
  const [localSearch, setLocalSearch] = useState(props.defaultSearch ?? "");
  const [localSelection, setLocalSelection] = useState(
    props.defaultSelectedIds ?? [],
  );
  const [localExpansion, setLocalExpansion] = useState(
    props.defaultExpandedIds ?? [],
  );
  const [folded, setFolded] = useState({ query: "", ids: new Set<string>() });
  const search = props.search ?? localSearch;
  const query = search.trim().toLowerCase();
  const collapsed = folded.query === query ? folded.ids : new Set<string>();
  if (query !== folded.query) setFolded({ query, ids: collapsed });
  const expanded = new Set(props.expandedIds ?? localExpansion);
  const ids = props.selectedIds ?? localSelection;
  const selected = new Set(
    selectionMode === "multiple"
      ? ids
      : ids.slice(0, selectionMode === "none" ? 0 : 1),
  );
  const nodes = visibleNodes(props, expanded, selected, query, collapsed);
  const enabled = nodes.filter((node) => !node.disabled);
  const elements = useRef(new Map<string, HTMLElement>());
  const previous = useRef<TreeNode<Row>[]>([]);
  const restore = useRef(false);
  const [cursor, setCursor] = useState<string>();
  const available = new Set(enabled.map((node) => node.id));
  const oldIndex = previous.current.findIndex((node) => node.id === cursor);
  let anchor = previous.current[oldIndex];
  while (anchor && !available.has(anchor.id)) anchor = anchor.parent;
  const active =
    cursor !== undefined && available.has(cursor)
      ? cursor
      : (anchor?.id ??
        (oldIndex >= 0
          ? enabled[Math.min(oldIndex, enabled.length - 1)]
          : (enabled.find((node) => node.selected) ?? enabled[0])
        )?.id);
  useLayoutEffect(() => {
    previous.current = enabled;
    if (restore.current && active !== undefined) {
      const element = elements.current.get(active);
      if (element?.ownerDocument.activeElement === element?.ownerDocument.body)
        element?.focus();
    }
    restore.current = false;
  });

  function changeSearch(value: string) {
    if (props.search === undefined) setLocalSearch(value);
    props.onSearchChange?.(value);
  }
  function expand(node: TreeNode<Row>) {
    if (node.expanded === undefined || node.disabled) return;
    if (query) {
      setFolded({ query, ids: toggle(collapsed, node.id) });
      return;
    }
    const next = [...toggle(expanded, node.id)];
    if (props.expandedIds === undefined) setLocalExpansion(next);
    props.onExpandedIdsChange?.(next);
  }
  function select(node: TreeNode<Row>) {
    if (selectionMode === "none" || node.disabled) return;
    const next =
      selectionMode === "multiple" ? [...toggle(selected, node.id)] : [node.id];
    if (props.selectedIds === undefined) setLocalSelection(next);
    props.onSelectedIdsChange?.(next);
  }
  function activate(node: TreeNode<Row>) {
    if (node.disabled) return;
    if (selectionMode === "none" && node.expanded !== undefined) expand(node);
    select(node);
    props.onActivate?.(node.item);
  }

  function keyDown(
    event: KeyboardEvent<HTMLElement>,
    node: TreeNode<Row>,
    grid: boolean,
  ) {
    if (
      node.disabled ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229 ||
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey
    )
      return;
    const row = event.currentTarget;
    const cells = grid
      ? [...row.querySelectorAll<HTMLElement>(":scope > td")]
      : [];
    const column = cells.indexOf(event.target as HTMLElement);
    if (event.target !== row && column < 0) return;
    const index = enabled.indexOf(node);
    const move = (target?: TreeNode<Row>) => {
      if (!target) return;
      const targetRow = elements.current.get(target.id);
      (
        targetRow?.querySelectorAll<HTMLElement>(":scope > td")[column] ??
        targetRow
      )?.focus();
    };
    switch (event.key) {
      case "ArrowDown":
        move(enabled[index + 1]);
        break;
      case "ArrowUp":
        move(enabled[index - 1]);
        break;
      case "Home":
        if (column >= 0) cells[0]?.focus();
        else move(enabled[0]);
        break;
      case "End":
        if (column >= 0) cells.at(-1)?.focus();
        else move(enabled.at(-1));
        break;
      case "ArrowRight":
        if (column < 0 && node.expanded === false) expand(node);
        else if (grid) cells[column + 1]?.focus();
        else if (node.expanded && (enabled[index + 1]?.level ?? 0) > node.level)
          move(enabled[index + 1]);
        break;
      case "ArrowLeft":
        if (column >= 0) (cells[column - 1] ?? row).focus();
        else if (node.expanded) expand(node);
        else {
          let parent = node.parent;
          while (parent?.disabled) parent = parent.parent;
          move(parent);
        }
        break;
      case "Enter":
        activate(node);
        break;
      case " ":
        select(node);
        break;
      case "Escape":
        if (column < 0) return;
        row.focus();
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  function rowProps(node: TreeNode<Row>, grid = false) {
    const checked = props.showCheckboxes && !grid;
    return {
      ref(element: HTMLElement | null) {
        if (element) elements.current.set(node.id, element);
        else {
          const previousRow = elements.current.get(node.id);
          if (previousRow?.contains(previousRow.ownerDocument.activeElement))
            restore.current = true;
          elements.current.delete(node.id);
        }
      },
      tabIndex: node.id === active ? 0 : -1,
      "aria-disabled": node.disabled || undefined,
      "aria-expanded": node.expanded,
      "aria-selected":
        selectionMode === "none" || checked ? undefined : node.selected,
      "aria-checked":
        selectionMode !== "none" && checked ? node.selected : undefined,
      "aria-level": node.level,
      "aria-posinset": node.index,
      "aria-setsize": node.siblings,
      onFocus: () => {
        if (!node.disabled) setCursor(node.id);
      },
      onKeyDown: (event: KeyboardEvent<HTMLElement>) =>
        keyDown(event, node, grid),
      onClick(event: MouseEvent<HTMLElement>) {
        if (
          node.disabled ||
          event.defaultPrevented ||
          !(event.target instanceof Element) ||
          event.target.closest(
            'button, a, input, select, textarea, [role="button"], [contenteditable], [data-tree-actions]',
          )
        )
          return;
        event.currentTarget.focus();
        if (event.target.closest("[data-tree-toggle]")) expand(node);
        else if (event.target.closest("[data-tree-check]")) select(node);
        else activate(node);
      },
    };
  }

  return {
    nodes,
    search,
    changeSearch,
    rowProps,
    multiple: selectionMode === "multiple",
    busy: props.state === "loading" || props.state === "refreshing",
  };
}
