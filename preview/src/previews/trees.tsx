import {
  IqujiBadge,
  IqujiIconButton,
  IqujiSegmentedControl,
  IqujiTree,
  IqujiTreeList,
  type IqujiTreeProps,
} from "@iquji-community/web-component";
import { IqujiTreeTable } from "@iquji-community/web-component/data-table";
import { IqujiIcon } from "@iquji-community/web-icons";
import { useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";

type DocumentEntry = {
  id: string;
  title: string;
  owner: string;
  updated: string;
  published?: boolean;
  children?: DocumentEntry[];
};

function useDirectory(): IqujiTreeProps<DocumentEntry> {
  const t = usePreviewText();
  const lin = t("林", "Lin");
  const chen = t("陈", "Chen");
  const zhou = t("周", "Zhou");
  return {
    label: t("文档目录", "Document directory"),
    searchLabel: t("搜索文档", "Search documents"),
    noResultsLabel: t(
      "没有找到文档，试试其他关键词。",
      "No documents found. Try another name.",
    ),
    items: [
      {
        id: "walk",
        title: t("城市漫步", "City walks"),
        owner: lin,
        updated: "12-17",
        children: [
          {
            id: "guide",
            title: t("城市漫步指南", "City walk guide"),
            owner: lin,
            updated: "12-17",
            published: true,
          },
          {
            id: "map",
            title: t("路线说明", "Route notes"),
            owner: chen,
            updated: "12-15",
          },
        ],
      },
      {
        id: "visits",
        title: t("场馆参观", "Visiting hours"),
        owner: zhou,
        updated: "12-16",
        children: [
          {
            id: "library",
            title: t("图书馆开放时间", "Library hours"),
            owner: zhou,
            updated: "12-14",
            published: true,
          },
          {
            id: "museum",
            title: t("博物馆预约指南", "Museum bookings"),
            owner: lin,
            updated: "12-16",
          },
        ],
      },
    ],
    getId: (item) => item.id,
    getLabel: (item) => item.title,
    getChildren: (item) => item.children,
    renderIcon: (item) => (
      <IqujiIcon
        decorative
        name={item.children ? "folder" : "book-open"}
        size={16}
      />
    ),
    defaultExpandedIds: ["walk", "visits"],
    defaultSelectedIds: ["guide"],
  };
}

function TreeExample() {
  const directory = useDirectory();
  return <IqujiTree {...directory} />;
}

function DocumentBrowser({ initial }: { initial: "list" | "table" }) {
  const t = usePreviewText();
  const directory = useDirectory();
  const [view, setView] = useState(initial);
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(["walk", "visits"]);
  const [selected, setSelected] = useState<string[]>([]);
  const [changed, setChanged] = useState<string[]>([]);
  const status = (item: DocumentEntry) => {
    if (item.children)
      return t(`${item.children.length} 篇`, `${item.children.length} files`);
    const published = !!item.published !== changed.includes(item.id);
    return (
      <IqujiBadge tone={published ? "success" : "neutral"}>
        {published ? t("已发布", "Published") : t("草稿", "Draft")}
      </IqujiBadge>
    );
  };
  const options: IqujiTreeProps<DocumentEntry> = {
    ...directory,
    selectionMode: "multiple",
    showCheckboxes: true,
    selectedIds: selected,
    onSelectedIdsChange: setSelected,
    expandedIds: expanded,
    onExpandedIdsChange: setExpanded,
    search,
    onSearchChange: setSearch,
    renderActions: (item) => {
      if (item.children) return null;
      const published = !!item.published !== changed.includes(item.id);
      return (
        <IqujiIconButton
          compact
          label={
            published
              ? t(`将「${item.title}」移回草稿`, `Unpublish ${item.title}`)
              : t(`发布「${item.title}」`, `Publish ${item.title}`)
          }
          icon={
            <IqujiIcon
              decorative
              name={published ? "undo" : "upload"}
              size={16}
            />
          }
          onClick={() =>
            setChanged((old) =>
              old.includes(item.id)
                ? old.filter((id) => id !== item.id)
                : [...old, item.id],
            )
          }
        />
      );
    },
  };
  return (
    <div
      style={{
        display: "grid",
        gap: 16,
        gridTemplateColumns: "minmax(0, 1fr)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <IqujiSegmentedControl<"list" | "table">
          label={t("显示方式", "Document view")}
          value={view}
          onChange={setView}
          options={[
            { label: t("列表", "List"), value: "list" },
            { label: t("表格", "Table"), value: "table" },
          ]}
        />
        <span
          aria-live="polite"
          style={{
            color: "var(--iquji-color-muted)",
            fontSize: "var(--iquji-font-size-body-sm)",
          }}
        >
          {t(`已选 ${selected.length} 项`, `${selected.length} selected`)}
        </span>
      </div>
      {view === "list" ? (
        <IqujiTreeList
          {...options}
          renderDescription={(item) =>
            !item.children &&
            t(
              `${item.owner} 更新于 ${item.updated}`,
              `${item.owner} · Updated ${item.updated}`,
            )
          }
          renderMeta={status}
        />
      ) : (
        <IqujiTreeTable
          {...options}
          columns={[
            { accessorKey: "title", header: t("文档名称", "Document") },
            { accessorKey: "owner", header: t("负责人", "Owner") },
            { accessorKey: "updated", header: t("更新时间", "Updated") },
            {
              id: "status",
              header: t("状态", "Status"),
              cell: ({ row }) => status(row.original),
            },
          ]}
        />
      )}
    </div>
  );
}

function TreeListExample() {
  return <DocumentBrowser initial="list" />;
}
function TreeTableExample() {
  return <DocumentBrowser initial="table" />;
}

export const treePreviews: readonly ComponentPreview[] = [
  {
    id: "tree",
    name: "IqujiTree",
    category: "导航",
    description: "展开文件夹查找文档，输入标题可以同时看到它所在的目录。",
    keywords: "目录树 文件夹 层级 tree folder directory",
    render: () => <TreeExample />,
  },
  {
    id: "tree-list",
    name: "IqujiTreeList",
    category: "导航",
    description: "按层级浏览带有说明和状态的文档，还可以逐项发布或移回草稿。",
    keywords: "树形列表 树列表 tree list hierarchy",
    render: () => <TreeListExample />,
  },
  {
    id: "tree-table",
    name: "IqujiTreeTable",
    category: "导航",
    description:
      "展开分组对比不同文档的负责人和更新时间。点击列名可在各组内排序。",
    keywords: "树形表格 树表格 tree table treegrid",
    render: () => <TreeTableExample />,
  },
];
