import {
  IqujiBadge,
  IqujiButton,
  IqujiDialog,
  IqujiIconButton,
  IqujiNavigationRail,
  IqujiTree,
} from "@iquji-community/web-component";
import {
  IqujiConfirmDialog,
  IqujiNewTabPage,
  IqujiSearchDialog,
} from "@iquji-community/web-component/patterns";
import { IqujiWindowTitleBar } from "@iquji-community/web-component/window";
import {
  IqujiWorkbench,
  type IqujiWorkbenchState,
} from "@iquji-community/web-component/workbench";
import { IqujiIcon } from "@iquji-community/web-icons";
import { useIqujiTheme } from "@iquji-community/web-theme";
import { type KeyboardEvent, lazy, Suspense, useEffect, useState } from "react";
import type { ComponentPreview } from "../catalog";
import { usePreviewText } from "../i18n/use-preview-text";
import "@iquji-community/web-editor/styles.css";

const Editor = lazy(async () => ({
  default: (await import("@iquji-community/web-editor/text")).IqujiTextEditor,
}));

const initialLayout: IqujiWorkbenchState = {
  view: "split",
  navigationWidth: 240,
  secondaryWidth: 420,
  navigationCollapsed: false,
};

function readLayout(key: string): IqujiWorkbenchState {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    if (
      saved?.version === 1 &&
      ["split", "primary", "focus-primary", "focus-secondary"].includes(
        saved.view,
      ) &&
      typeof saved.navigationCollapsed === "boolean" &&
      Number.isFinite(saved.navigationWidth) &&
      saved.navigationWidth >= 180 &&
      saved.navigationWidth <= 420 &&
      Number.isFinite(saved.secondaryWidth) &&
      saved.secondaryWidth >= 280 &&
      saved.secondaryWidth <= 640
    ) {
      return {
        view: saved.view,
        navigationCollapsed: saved.navigationCollapsed,
        navigationWidth: saved.navigationWidth,
        secondaryWidth: saved.secondaryWidth,
      };
    }
  } catch {
    return initialLayout;
  }
  return initialLayout;
}

function useDocuments() {
  const t = usePreviewText();
  return [
    {
      id: "guide",
      title: t("城市漫步指南", "City walk guide"),
      body: t(
        "从图书馆北门出发，沿着河岸步道向西走。第一座石桥旁有一幅旧地图，标着这一带最早的渡口。\n\n穿过拱廊，在长椅旁停留片刻。向南能看到钟楼和广场上的露天书摊。",
        "Start at the north entrance of the library and follow the river west. Beside the first stone bridge, an old map marks the earliest ferry crossing.\n\nWalk through the arcade and pause at the bench. Look south for the clock tower and the outdoor book stalls in the square.",
      ),
      note: t(
        "补充全程时长，并确认河边步道是否适合轮椅通行。",
        "Add the total walking time and check wheelchair access along the river.",
      ),
    },
    {
      id: "map",
      title: t("路线说明", "Route notes"),
      body: t(
        "全程约两公里，步行约需四十分钟。广场东侧设有饮水点和无障碍洗手间。",
        "The two-kilometre walk takes about forty minutes. There is a drinking fountain and an accessible restroom on the east side of the square.",
      ),
      note: t("将饮水点标到地图上。", "Mark the fountain on the map."),
    },
    {
      id: "library",
      title: t("图书馆开放时间", "Library hours"),
      body: t(
        "周二至周六，阅览室从上午九点开放至下午五点。周日提供预约导览。",
        "The reading room is open Tuesday through Saturday from nine to five. Guided visits are available on Sundays by appointment.",
      ),
      note: t("请确认周日的预约方式。", "Confirm how to book a Sunday visit."),
    },
  ];
}

function NewTabPageExample() {
  const t = usePreviewText();
  const documents = useDocuments();
  const [id, setId] = useState<string>();
  return (
    <>
      <IqujiNewTabPage
        heading={t("打开文档", "Open a document")}
        items={documents.map((doc) => ({
          id: doc.id,
          label: doc.title,
          icon: <IqujiIcon decorative name="book-open" />,
        }))}
        onSelect={setId}
      />
      <p aria-live="polite">{documents.find((doc) => doc.id === id)?.body}</p>
    </>
  );
}

export function DocumentReviewWorkbench({
  mode = "embedded",
}: {
  mode?: "embedded" | "full" | "window" | "page";
}) {
  const t = usePreviewText();
  const theme = useIqujiTheme();
  const seed = useDocuments();
  const [documents, setDocuments] = useState(seed);
  const [open, setOpen] = useState(["guide", "map"]);
  const [selected, setSelected] = useState("guide");
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string>();
  const [closing, setClosing] = useState<string>();
  const [filter, setFilter] = useState("");
  const [folders, setFolders] = useState(["walk", "visits"]);
  const [commands, setCommands] = useState(false);
  const [settings, setSettings] = useState(false);
  const [layout, setLayout] = useState(initialLayout);
  const [width, setWidth] = useState(0);
  const key = `community-review-${mode}`;
  useEffect(() => {
    setLayout(readLayout(key));
  }, [key]);
  const changeLayout = (next: IqujiWorkbenchState) => {
    setLayout(next);
    try {
      localStorage.setItem(key, JSON.stringify({ ...next, version: 1 }));
    } catch {
      /* In-memory preferences still work. */
    }
  };
  const current = documents.find((doc) => doc.id === selected) ?? seed[0];
  if (!current) return null;
  const choose = (id: string) => {
    setSelected(id);
    setEditing(undefined);
    setOpen((list) => (list.includes(id) ? list : [...list, id]));
    if (layout.view === "focus-secondary" || width < 660)
      changeLayout({ ...layout, view: "focus-primary" });
  };
  const create = () => {
    const id = `draft-${documents.length + 1}`;
    const title = t(
      `新文档 ${documents.length + 1}`,
      `New document ${documents.length + 1}`,
    );
    setDocuments([
      ...documents,
      {
        id,
        title,
        body: "",
        note: t(
          "撰写正文，保存后提交评审。",
          "Write and save a first draft for review.",
        ),
      },
    ]);
    setFilter("");
    choose(id);
    setEditing(id);
  };
  const close = (id: string) => {
    const rest = open.filter((item) => item !== id);
    setOpen(rest);
    if (selected === id)
      setSelected(
        rest[open.indexOf(id)] ?? rest.at(-1) ?? documents[0]?.id ?? "",
      );
    setEdits((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
    if (editing === id) setEditing(undefined);
    setClosing(undefined);
  };
  const dirty = (doc: typeof current) =>
    edits[doc.id] !== undefined && edits[doc.id] !== doc.body;
  const save = () => {
    setDocuments(
      documents.map((doc) =>
        doc.id === current.id
          ? { ...doc, body: edits[doc.id] ?? doc.body }
          : doc,
      ),
    );
    setEditing(undefined);
  };
  const openSearch = () => setCommands(true);
  const onShortcut = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229 ||
      event.repeat ||
      event.shiftKey ||
      event.altKey ||
      !(event.ctrlKey || event.metaKey) ||
      event.key.toLowerCase() !== "k" ||
      (event.target instanceof Element &&
        event.target.closest(
          'input, textarea, select, [contenteditable], [role="textbox"], [role="application"]',
        ))
    )
      return;
    event.preventDefault();
    openSearch();
  };
  const title = t("文档评审", "Document review");
  const search = t("搜索文档", "Search documents");
  const newDocument = t("新建文档", "New document");
  const closeLabel = t("关闭", "Close");
  const toolbar = (
    <>
      <strong
        style={{
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          flex: 1,
        }}
      >
        {title}
      </strong>
      <IqujiIconButton
        compact
        icon={<IqujiIcon decorative name="search" />}
        label={search}
        aria-keyshortcuts="Control+k Meta+k"
        onClick={openSearch}
      />
      <IqujiIconButton
        compact
        icon={<IqujiIcon decorative name="plus" />}
        label={newDocument}
        onClick={create}
      />
      <IqujiIconButton
        compact
        icon={<IqujiIcon decorative name="settings" />}
        label={t("偏好设置", "Preferences")}
        onClick={() => setSettings(true)}
      />
    </>
  );
  type Entry = { id: string; title: string; children?: Entry[] };
  const directory: Entry[] = [
    {
      id: "walk",
      title: t("城市漫步", "City walks"),
      children: documents.filter(
        (doc) => doc.id === "guide" || doc.id === "map",
      ),
    },
    {
      id: "visits",
      title: t("场馆参观", "Visiting hours"),
      children: documents.filter((doc) => doc.id === "library"),
    },
    ...documents.filter((doc) => doc.id.startsWith("draft-")),
  ];
  const navigation = (
    <div style={{ padding: 12 }}>
      <IqujiTree<Entry>
        label={t("文档目录", "Document directory")}
        items={directory}
        getId={(entry) => entry.id}
        getLabel={(entry) => entry.title}
        getChildren={(entry) => entry.children}
        expandedIds={folders}
        onExpandedIdsChange={setFolders}
        selectedIds={[current.id]}
        onActivate={(entry) => {
          if (!entry.children) return choose(entry.id);
          if (!filter.trim())
            setFolders((ids) =>
              ids.includes(entry.id)
                ? ids.filter((id) => id !== entry.id)
                : [...ids, entry.id],
            );
        }}
        searchLabel={t("筛选标题", "Filter by title")}
        noResultsLabel={t("没有匹配的文档", "No matching documents")}
        search={filter}
        onSearchChange={setFilter}
        renderIcon={(entry) => (
          <IqujiIcon
            decorative
            name={entry.children ? "folder" : "book-open"}
            size={16}
          />
        )}
      />
    </div>
  );
  const primary = (
    <article
      style={{
        maxWidth: "68ch",
        marginInline: "auto",
        padding: "clamp(16px, 4%, 40px)",
        overflowWrap: "anywhere",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
        }}
      >
        <IqujiBadge tone={dirty(current) ? "warning" : "neutral"}>
          {dirty(current) ? t("尚未保存", "Unsaved") : t("待评审", "In review")}
        </IqujiBadge>
        {editing === current.id ? (
          <IqujiButton compact onClick={save}>
            {t("保存", "Save")}
          </IqujiButton>
        ) : (
          <IqujiButton
            compact
            iconStart={<IqujiIcon decorative name="pencil" size={16} />}
            onClick={() => setEditing(current.id)}
          >
            {t("编辑", "Edit")}
          </IqujiButton>
        )}
      </div>
      <h2
        style={{
          fontSize: "1.5rem",
          fontWeight: "var(--iquji-font-weight-semibold)",
          lineHeight: 1.35,
          marginBlock: "1.2em .6em",
        }}
      >
        {current.title}
      </h2>
      {editing === current.id ? (
        <Suspense fallback={<p>{t("正在载入编辑器", "Loading editor")}</p>}>
          <Editor
            documentKey={current.id}
            ariaLabel={t("文档正文", "Document body")}
            preset="text"
            labels={{
              edit: t("编辑", "Edit"),
              preview: t("预览", "Preview"),
              format: t("格式化", "Format"),
              invalid: t("内容无效", "Invalid content"),
            }}
            value={edits[current.id] ?? current.body}
            onChange={(body) =>
              setEdits((previous) => ({ ...previous, [current.id]: body }))
            }
          />
        </Suspense>
      ) : (
        <p
          style={{ whiteSpace: "pre-line", lineHeight: 1.8, fontSize: "1rem" }}
        >
          {edits[current.id] ?? current.body}
        </p>
      )}
    </article>
  );
  const note = (doc: typeof current) => (
    <section style={{ padding: 20, lineHeight: 1.65 }}>
      <h3
        style={{
          fontSize: "1rem",
          fontWeight: "var(--iquji-font-weight-semibold)",
          marginBlock: "0 8px",
        }}
      >
        {t("评审意见", "Review note")}
      </h3>
      <p style={{ marginBlock: "0 16px" }}>{doc.note}</p>
      <IqujiButton compact variant="secondary" onClick={() => choose(doc.id)}>
        {t("查看原文", "Read document")}
      </IqujiButton>
    </section>
  );
  return (
    <>
      {mode === "page" ? (
        <div
          onKeyDownCapture={onShortcut}
          style={{ maxWidth: 920, margin: "auto", padding: 20 }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {toolbar}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 360px),1fr))",
              marginTop: 24,
            }}
          >
            {navigation}
            <div style={{ background: "var(--iquji-color-surface)" }}>
              {primary}
              {note(current)}
            </div>
          </div>
        </div>
      ) : (
        <div
          data-review={mode}
          onKeyDownCapture={onShortcut}
          style={{
            height: mode === "embedded" ? 360 : "100dvh",
            minWidth: 0,
            overflow: "hidden",
          }}
        >
          <IqujiWorkbench
            value={layout}
            onChange={changeLayout}
            onLayoutChange={(size) =>
              setWidth(
                size.primaryWidth + size.secondaryWidth + size.navigationWidth,
              )
            }
            heightMode={mode === "embedded" ? "container" : "viewport"}
            labels={{
              skipToContent: t("跳至工作区", "Skip to workspace"),
              navigation: t("文档目录", "Document list"),
              primary: t("阅读区", "Reading pane"),
              secondary: t("评审栏", "Review pane"),
              resizeNavigation: t("调整文档目录", "Resize documents"),
              resizeSecondary: t("调整评审栏", "Resize review pane"),
              focusPrimary: t("聚焦阅读区", "Focus reading pane"),
              focusSecondary: t("聚焦评审栏", "Focus review pane"),
              restore: t("恢复布局", "Restore layout"),
              documents: t("已打开的文档", "Open documents"),
              addDocument: t("新增页签", "Add tab"),
              closeDocument: (tab) =>
                t(`关闭 ${tab.label}`, `Close ${tab.label}`),
            }}
            titleBar={
              mode === "window" && (
                <IqujiWindowTitleBar
                  dragRegion
                  windowControlsSpace={72}
                  windowControlsPlacement="start"
                  aria-label={t("窗口标题", "Window title")}
                >
                  {current.title}
                </IqujiWindowTitleBar>
              )
            }
            rail={
              mode !== "embedded" && (
                <IqujiNavigationRail
                  label={t("工作区", "Workspace")}
                  items={[
                    {
                      id: "documents",
                      icon: <IqujiIcon decorative name="book-open" />,
                      label: t("文档", "Documents"),
                      active: true,
                      onSelect: () => changeLayout(initialLayout),
                    },
                    {
                      id: "review",
                      icon: <IqujiIcon decorative name="file-search" />,
                      label: t("查找文档", "Find document"),
                      onSelect: openSearch,
                    },
                  ]}
                />
              )
            }
            toolbar={toolbar}
            navigation={navigation}
            primary={primary}
            secondary={{
              kind: "documents",
              activeId: current.id,
              tabs: open.flatMap((id) => {
                const doc = documents.find((item) => item.id === id);
                return doc
                  ? [
                      {
                        id,
                        label: doc.title,
                        dirty: dirty(doc),
                        content: note(doc),
                      },
                    ]
                  : [];
              }),
              onActiveChange: (id) => {
                if (id) {
                  setSelected(id);
                  setEditing(undefined);
                }
              },
              onAdd: create,
              onClose: (id) => {
                const doc = documents.find((item) => item.id === id);
                if (doc && dirty(doc)) setClosing(id);
                else close(id);
              },
            }}
            statusBar={
              <div
                style={{
                  padding: "6px 14px",
                  fontSize: "var(--iquji-font-size-caption)",
                  color: "var(--iquji-color-muted)",
                }}
                aria-live="polite"
              >
                {t(
                  `${open.length} 份文档已打开 · 仅保存在内存中`,
                  `${open.length} open · In-memory session`,
                )}
              </div>
            }
          />
        </div>
      )}
      <IqujiSearchDialog
        open={commands}
        onOpenChange={setCommands}
        title={t("查找或新建文档", "Find or create a document")}
        closeLabel={closeLabel}
        emptyLabel={t("未找到文档", "No results")}
        placeholder={search}
        groups={[
          {
            id: "commands",
            label: t("操作", "Actions"),
            items: [{ id: "create", title: newDocument }],
          },
          { id: "documents", label: t("文档", "Documents"), items: documents },
        ]}
        onSelect={(id) => {
          setCommands(false);
          if (id === "create") create();
          else choose(id);
        }}
      />
      <IqujiConfirmDialog
        open={!!closing}
        title={t("放弃未保存的更改？", "Discard unsaved changes?")}
        closeLabel={closeLabel}
        cancelLabel={t("取消", "Cancel")}
        confirmLabel={t("放弃更改", "Discard changes")}
        onOpenChange={(next) => {
          if (!next) setClosing(undefined);
        }}
        onConfirm={() => {
          if (closing) close(closing);
        }}
      >
        {t(
          "关闭此页签将删除未保存的修改。",
          "Closing the tab will remove the unsaved edits.",
        )}
      </IqujiConfirmDialog>
      <IqujiDialog
        open={settings}
        title={t("偏好设置", "Preferences")}
        closeLabel={closeLabel}
        onOpenChange={setSettings}
        size="sm"
      >
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <IqujiButton
            variant="secondary"
            onClick={() =>
              theme.setMode(theme.resolvedTheme === "dark" ? "light" : "dark")
            }
          >
            {theme.resolvedTheme === "dark"
              ? t("切换浅色", "Use light theme")
              : t("切换深色", "Use dark theme")}
          </IqujiButton>
          {mode !== "page" && (
            <IqujiButton
              variant="secondary"
              onClick={() => changeLayout(initialLayout)}
            >
              {t("恢复默认布局", "Reset layout")}
            </IqujiButton>
          )}
        </div>
      </IqujiDialog>
    </>
  );
}

export const desktopWorkbenchPreviews: readonly ComponentPreview[] = [
  {
    id: "workbench",
    name: "IqujiWorkbench",
    category: "布局与桌面",
    description: "在评审工作台中筛选和编辑文档，切换页签并调整分栏。",
    keywords: "document review workbench tabs split pane 文档评审",
    render: () => <DocumentReviewWorkbench />,
  },
  {
    id: "new-tab-page",
    name: "IqujiNewTabPage",
    category: "布局与桌面",
    description: "在新标签页中选择要打开的文档。",
    keywords: "new tab page panel 新标签页 面板",
    render: () => <NewTabPageExample />,
  },
];
