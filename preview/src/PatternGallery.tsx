import {
  IqujiBadge,
  IqujiButton,
  IqujiButtonLink,
  IqujiField,
  IqujiInput,
  IqujiPagination,
  IqujiSelect,
  IqujiTextarea,
} from "@iquji-community/web-component";
import {
  IqujiConfirmDialog,
  IqujiSettingsSwitchRow,
} from "@iquji-community/web-component/patterns";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { usePreviewText } from "./i18n/use-preview-text";
import { ExampleScope } from "./LiveExample";
import "./styles/patterns.css";

type Text = ReturnType<typeof usePreviewText>;

import { patterns } from "./patterns";

type Pattern = keyof typeof patterns;
const patternKeys = Object.keys(patterns) as Pattern[];

type Document = {
  id: number;
  title: string;
  content: string;
  age: number;
  reviewed: boolean;
};
function initialDocuments(t: Text): Document[] {
  return [
    {
      id: 1,
      title: t(
        "河岸步道无障碍导览图与沿途休息设施说明",
        "River trail field guide to accessible paths and rest stops along the waterfront",
      ),
      content: t(
        "从西入口沿木栈道向东走。第一处休息区旁设有饮水点。",
        "Follow the boardwalk east from the west entrance. A water fountain sits beside the first rest stop.",
      ),
      age: 0,
      reviewed: false,
    },
    {
      id: 2,
      title: t("观察笔记", "Field notes"),
      content: t(
        "观鸟台面向湿地。清晨可以看到白鹭在浅水区觅食。",
        "The bird hide overlooks the wetland. Egrets feed in the shallows at dawn.",
      ),
      age: 1,
      reviewed: true,
    },
    {
      id: 3,
      title: t("春季花期", "Spring flowering calendar"),
      content: t(
        "沿林地小径寻找木兰，花期通常从三月开始。",
        "Look for magnolias on the woodland trail from March.",
      ),
      age: 4,
      reviewed: true,
    },
    {
      id: 4,
      title: t("志愿者手册", "Volunteer handbook"),
      content: t(
        "每次巡查后，在地图上标记需要维修的路牌。",
        "Mark damaged signs on the map after each walk.",
      ),
      age: 6,
      reviewed: false,
    },
    {
      id: 5,
      title: t("渡口旧照", "Ferry photographs"),
      content: t(
        "这组照片记录了渡口从木制码头到石阶的变化。",
        "This collection follows the transition from timber piers to stone steps.",
      ),
      age: 10,
      reviewed: true,
    },
    {
      id: 6,
      title: t("夏季导览", "Summer tours"),
      content: t(
        "导览从西入口出发，在林地小径结束。",
        "Tours begin at the west entrance and finish on the woodland trail.",
      ),
      age: 22,
      reviewed: true,
    },
  ];
}

function DocumentRows({
  docs,
  open,
}: {
  docs: Document[];
  open: (doc: Document) => void;
}) {
  const t = usePreviewText();
  return (
    <div className="pattern-rows">
      {docs.map((doc) => (
        <button
          className="pattern-row"
          key={doc.id}
          type="button"
          onClick={() => open(doc)}
        >
          <span>{doc.title}</span>
          <IqujiBadge tone={doc.reviewed ? "success" : "neutral"}>
            {doc.reviewed ? t("已审阅", "Reviewed") : t("待审阅", "Pending")}
          </IqujiBadge>
        </button>
      ))}
    </div>
  );
}

type DocumentsProps = { docs: Document[]; open: (doc: Document) => void };
function Dashboard({ docs, open }: DocumentsProps) {
  const t = usePreviewText();
  const [days, setDays] = useState(7);
  const [expanded, setExpanded] = useState(false);
  const items = docs.filter((doc) => doc.reviewed && doc.age < days);
  const previous = docs.filter(
    (doc) => doc.reviewed && doc.age >= days && doc.age < days * 2,
  ).length;
  return (
    <>
      <div className="pattern-toolbar">
        <strong>{t("审阅进度", "Review activity")}</strong>
        <IqujiSelect
          aria-label={t("统计周期", "Period")}
          value={days}
          onValueChange={(v) => v && setDays(v)}
          options={[7, 14, 30].map((value) => ({
            value,
            label: t(`过去 ${value} 天`, `Last ${value} days`),
          }))}
        />
      </div>
      <div className="pattern-metric">
        {t(`已审阅 ${items.length} 篇`, `${items.length} documents reviewed`)}
      </div>
      <span className="pattern-meta">
        {t(
          `前 ${days} 天为 ${previous} 篇。每篇文档仅统计一次。`,
          `${previous} in the preceding ${days} days. Each document counts once.`,
        )}
      </span>
      <div>
        <IqujiButton
          variant="secondary"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded
            ? t("收起明细", "Hide breakdown")
            : t("查看明细", "Show breakdown")}
        </IqujiButton>
      </div>
      {expanded && <DocumentRows docs={items} open={open} />}
    </>
  );
}

function Settings() {
  const t = usePreviewText();
  const [query, setQuery] = useState("");
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    dates: true,
  });
  const sections = [
    {
      title: t("阅读", "Reading"),
      items: [
        { id: "dates", label: t("显示更新日期", "Show update dates") },
        { id: "wrap", label: t("自动换行", "Wrap long lines") },
      ],
    },
    {
      title: t("审阅", "Review"),
      items: [
        {
          id: "reminder",
          label: t("提醒我查看待审文档", "Remind me about pending reviews"),
        },
      ],
    },
  ]
    .map((section) => ({
      ...section,
      items: section.items.filter((item) =>
        (section.title + item.label)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((section) => section.items.length > 0);
  return (
    <>
      <IqujiField label={t("查找设置", "Find a setting")}>
        <IqujiInput
          type="search"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
      </IqujiField>
      {sections.map((section) => (
        <section key={section.title}>
          <strong>{section.title}</strong>
          {section.items.map((item) => (
            <IqujiSettingsSwitchRow
              key={item.id}
              checked={enabled[item.id] ?? false}
              label={item.label}
              onChange={(e) =>
                setEnabled({ ...enabled, [item.id]: e.currentTarget.checked })
              }
            />
          ))}
        </section>
      ))}
      {!sections.length && <Empty reset={() => setQuery("")} />}
    </>
  );
}

function Empty({ reset }: { reset: () => void }) {
  const t = usePreviewText();
  return (
    <div className="pattern-toolbar">
      <span aria-live="polite">{t("没有匹配项", "No matches")}</span>
      <IqujiButton variant="secondary" compact onClick={reset}>
        {t("清除筛选", "Clear filters")}
      </IqujiButton>
    </div>
  );
}

function MasterDetail({
  docs,
  selected,
  select,
}: {
  docs: Document[];
  selected: Document;
  select: (doc: Document) => void;
}) {
  const t = usePreviewText();
  const [reading, setReading] = useState(false);
  const row = useRef<HTMLButtonElement>(null);
  const article = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const scrollTop = useRef(0);
  return (
    <div className="pattern-master" data-reading={reading}>
      <div className="pattern-rows" ref={list}>
        {docs.map((doc) => (
          <button
            type="button"
            key={doc.id}
            aria-current={doc.id === selected.id}
            ref={doc.id === selected.id ? row : null}
            className="pattern-row"
            onClick={() => {
              scrollTop.current = list.current?.scrollTop ?? 0;
              select(doc);
              setReading(true);
              requestAnimationFrame(() => article.current?.focus());
            }}
          >
            {doc.title}
          </button>
        ))}
      </div>
      <article
        ref={article}
        tabIndex={-1}
        aria-label={selected.title}
        className="pattern-body"
      >
        <IqujiButton
          compact
          variant="secondary"
          className="pattern-back"
          onClick={() => {
            setReading(false);
            requestAnimationFrame(() => {
              if (list.current) list.current.scrollTop = scrollTop.current;
              row.current?.focus({ preventScroll: true });
            });
          }}
        >
          {t("返回列表", "Back to list")}
        </IqujiButton>
        <strong>{selected.title}</strong>
        {selected.content}
      </article>
    </div>
  );
}

function Gallery({
  language,
  initial,
  picker,
}: {
  picker: boolean;
  language: "en" | "zh";
  initial: Pattern;
}) {
  const t = usePreviewText();
  const [docs, setDocs] = useState(() => initialDocuments(t));
  const [selectedId, setSelectedId] = useState(1);
  const selected =
    docs.find((doc) => doc.id === selectedId) ?? (docs[0] as Document);
  const [page, setPage] = useState(1);
  const [pattern, setPattern] = useState<Pattern>(initial);
  const [origin, setOrigin] = useState<Pattern>(initial);
  const [filter, setFilter] = useState("");
  const [pendingOnly, setPendingOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [titlesOnly, setTitlesOnly] = useState(false);
  const [edit, setEdit] = useState<Document | null>(null);
  const [invalid, setInvalid] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null);
  const [discard, setDiscard] = useState<Pattern | null>(null);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const stage = useRef<HTMLElement>(null);
  const pending = docs.filter((doc) => !doc.reviewed);
  const draft = drafts[selected.id] ?? selected.content;
  const editing = edit ?? selected;
  const original = docs.find((doc) => doc.id === editing.id);
  const dirty =
    editing.title !== (original?.title ?? "") ||
    editing.content !== (original?.content ?? "");
  useEffect(() => {
    if (!refreshing) return;
    const timer = setTimeout(() => setRefreshing(false), 650);
    return () => clearTimeout(timer);
  }, [refreshing]);
  function go(next: Pattern) {
    setPattern(next);
    requestAnimationFrame(() => stage.current?.focus());
  }
  function navigate(next: Pattern) {
    if (pattern === next) return;
    if (pattern === "edit" && dirty) {
      setDiscard(next);
      return;
    }
    setEdit(null);
    setInvalid(false);
    go(next);
  }
  function open(doc: Document) {
    if (pattern !== "detail") setOrigin(pattern);
    setSelectedId(doc.id);
    go("detail");
  }
  function search(value: string) {
    const term = value.trim();
    setInput(term);
    setQuery(term);
    if (term)
      setHistory(
        [term, ...history.filter((entry) => entry !== term)].slice(0, 3),
      );
  }
  function save(doc: Document) {
    const updated = { ...doc, age: 0, reviewed: false };
    setDocs([updated, ...docs.filter((item) => item.id !== doc.id)]);
    setSelectedId(doc.id);
  }

  function render(): ReactNode {
    switch (pattern) {
      case "list": {
        const results = docs.filter(
          (doc) =>
            (!pendingOnly || !doc.reviewed) &&
            doc.title.toLowerCase().includes(filter.trim().toLowerCase()),
        );
        const current = Math.min(
          page,
          Math.max(1, Math.ceil(results.length / 3)),
        );
        return (
          <>
            <div className="pattern-toolbar">
              <strong>{t("文档库", "Document library")}</strong>
              <div className="pattern-actions">
                <IqujiButton
                  variant="secondary"
                  compact
                  loading={refreshing}
                  onClick={() => setRefreshing(true)}
                >
                  {t("刷新", "Refresh")}
                </IqujiButton>
                <IqujiButton
                  compact
                  onClick={() => {
                    setEdit({
                      id: docs.length + 1,
                      title: "",
                      content: "",
                      age: 0,
                      reviewed: false,
                    });
                    go("edit");
                  }}
                >
                  {t("新建文档", "New document")}
                </IqujiButton>
              </div>
            </div>
            <div className="pattern-actions">
              <IqujiInput
                type="search"
                placeholder={t("按标题筛选", "Filter by title")}
                aria-label={t("按标题筛选", "Filter by title")}
                value={filter}
                onChange={(e) => {
                  setFilter(e.currentTarget.value);
                  setPage(1);
                }}
              />
              <IqujiSelect
                aria-label={t("审阅状态", "Review status")}
                value={pendingOnly}
                options={[
                  { value: false, label: t("全部状态", "All statuses") },
                  { value: true, label: t("待审阅", "Pending") },
                ]}
                onValueChange={(v) => {
                  setPendingOnly(v ?? false);
                  setPage(1);
                }}
              />
            </div>
            <div aria-busy={refreshing}>
              {results.length ? (
                <DocumentRows
                  docs={results.slice((current - 1) * 3, current * 3)}
                  open={open}
                />
              ) : (
                <Empty
                  reset={() => {
                    setPendingOnly(false);
                    setFilter("");
                    setPage(1);
                  }}
                />
              )}
            </div>
            {results.length > 0 && (
              <IqujiPagination
                total={results.length}
                page={current}
                pageSize={3}
                label={t("文档分页", "Document pages")}
                previousLabel={t("上一页", "Previous")}
                nextLabel={t("下一页", "Next")}
                onPageChange={setPage}
                summary={(total) => t(`共 ${total} 篇`, `${total} documents`)}
              />
            )}
          </>
        );
      }
      case "detail":
        return (
          <>
            <div className="pattern-toolbar">
              <IqujiButton
                compact
                variant="secondary"
                onClick={() => go(origin)}
              >
                {t("返回", "Back")}
              </IqujiButton>
              <IqujiButton compact onClick={() => go("edit")}>
                {t("编辑", "Edit")}
              </IqujiButton>
            </div>
            <strong>{selected.title}</strong>
            <div className="pattern-actions">
              <IqujiBadge tone={selected.reviewed ? "success" : "neutral"}>
                {selected.reviewed
                  ? t("已审阅", "Reviewed")
                  : t("待审阅", "Pending")}
              </IqujiBadge>
              <span className="pattern-meta">
                {selected.age
                  ? t(
                      `${selected.age} 天前更新`,
                      `Updated ${selected.age} days ago`,
                    )
                  : t("今天更新", "Updated today")}
              </span>
            </div>
            <div className="pattern-copy">{selected.content}</div>
            <strong>{t("相关文档", "Related reading")}</strong>
            <DocumentRows
              docs={docs.filter((doc) => doc.id !== selected.id).slice(0, 2)}
              open={open}
            />
          </>
        );
      case "overview":
        return (
          <>
            <strong>
              {t(
                `${pending.length} 篇文档待审阅`,
                `${pending.length} documents awaiting review`,
              )}
            </strong>
            <div className="pattern-actions">
              <IqujiButton
                onClick={() => {
                  setPendingOnly(true);
                  setFilter("");
                  setPage(1);
                  go("list");
                }}
              >
                {t("查看待审文档", "View pending documents")}
              </IqujiButton>
              <span className="pattern-meta">
                {t(
                  `文档库共 ${docs.length} 篇`,
                  `${docs.length} documents in the library`,
                )}
              </span>
            </div>
            <strong>{t("最近更新", "Recently updated")}</strong>
            <DocumentRows docs={docs.slice(0, 3)} open={open} />
          </>
        );
      case "settings":
        return <Settings />;
      case "dashboard":
        return <Dashboard docs={docs} open={open} />;
      case "search": {
        const results = docs.filter((doc) =>
          (titlesOnly ? doc.title : `${doc.title} ${doc.content}`)
            .toLowerCase()
            .includes(query.toLowerCase()),
        );
        return (
          <>
            <form
              className="pattern-actions"
              onSubmit={(e) => {
                e.preventDefault();
                search(input);
              }}
            >
              <IqujiInput
                type="search"
                aria-label={t("搜索文档", "Search documents")}
                placeholder={t("搜索文档", "Search documents")}
                value={input}
                onChange={(e) => setInput(e.currentTarget.value)}
              />
              <IqujiSelect
                aria-label={t("搜索范围", "Search scope")}
                value={titlesOnly}
                options={[
                  { value: false, label: t("全文", "Full text") },
                  { value: true, label: t("仅标题", "Titles only") },
                ]}
                onValueChange={(v) => setTitlesOnly(v ?? false)}
              />
              <IqujiButton type="submit">{t("搜索", "Search")}</IqujiButton>
            </form>
            {history.length > 0 && (
              <div className="pattern-actions">
                <span className="pattern-meta">
                  {t("最近搜索", "Recent searches")}
                </span>
                {history.map((term) => (
                  <IqujiButton
                    key={term}
                    compact
                    variant="ghost"
                    allowLabelWrap
                    onClick={() => search(term)}
                  >
                    {term}
                  </IqujiButton>
                ))}
              </div>
            )}
            <span className="pattern-meta" aria-live="polite">
              {t(`${results.length} 条结果`, `${results.length} results`)}
            </span>
            {results.length ? (
              <DocumentRows docs={results} open={open} />
            ) : (
              <Empty
                reset={() => {
                  search("");
                  setTitlesOnly(false);
                }}
              />
            )}
          </>
        );
      }
      case "edit":
        return (
          <form
            noValidate
            className="pattern-body"
            onSubmit={(e) => {
              e.preventDefault();
              if (!editing.title.trim()) {
                setInvalid(true);
                titleInput.current?.focus();
                return;
              }
              save({ ...editing, title: editing.title.trim() });
              if (!original) {
                setOrigin("list");
                setPage(1);
                setFilter("");
                setPendingOnly(false);
              }
              setEdit(null);
              setInvalid(false);
              go("detail");
            }}
          >
            <IqujiField
              label={t("文档标题", "Document title")}
              required
              error={
                invalid ? t("请填写标题。", "Enter a document title.") : null
              }
            >
              <IqujiInput
                ref={titleInput}
                value={editing.title}
                onChange={(e) => {
                  setInvalid(false);
                  setEdit({ ...editing, title: e.currentTarget.value });
                }}
              />
            </IqujiField>
            <IqujiField label={t("正文", "Content")}>
              <IqujiTextarea
                rows={5}
                value={editing.content}
                onChange={(e) =>
                  setEdit({ ...editing, content: e.currentTarget.value })
                }
              />
            </IqujiField>
            <div className="pattern-actions">
              <IqujiButton type="submit">{t("保存", "Save")}</IqujiButton>
              <IqujiButton
                variant="secondary"
                onClick={() => navigate(original ? "detail" : "list")}
              >
                {t("取消", "Cancel")}
              </IqujiButton>
            </div>
          </form>
        );
      case "master":
        return (
          <MasterDetail
            docs={docs}
            selected={selected}
            select={(doc) => setSelectedId(doc.id)}
          />
        );
      case "workspace":
        return (
          <>
            <IqujiSelect
              aria-label={t("当前文档", "Current document")}
              value={selected.id}
              options={docs.map((doc) => ({ value: doc.id, label: doc.title }))}
              onValueChange={(v) => v && setSelectedId(v)}
            />
            <IqujiField
              label={t("工作草稿", "Working draft")}
              description={t(
                "切换文档后，草稿会保留在当前页面。",
                "Switch documents to keep separate drafts on this page.",
              )}
            >
              <IqujiTextarea
                rows={6}
                value={draft}
                onChange={(e) =>
                  setDrafts({ ...drafts, [selected.id]: e.currentTarget.value })
                }
              />
            </IqujiField>
            <div className="pattern-actions">
              <IqujiButton
                disabled={draft === selected.content}
                onClick={() => {
                  save({ ...selected, content: draft });
                  const next = { ...drafts };
                  delete next[selected.id];
                  setDrafts(next);
                }}
              >
                {t("保存文档", "Save document")}
              </IqujiButton>
              <span aria-live="polite" className="pattern-meta">
                {draft === selected.content
                  ? t("已保存", "Saved")
                  : t("有未保存的更改", "Unsaved changes")}
              </span>
            </div>
          </>
        );
      case "desktop":
      case "workbench": {
        const windowed = pattern === "desktop";
        return (
          <>
            <strong>{t("文档审阅工作台", "Document review workbench")}</strong>
            <div>
              {windowed
                ? t(
                    "检查标题栏、拖动区域和窗口控件预留空间。",
                    "Inspect the title bar, drag regions and space reserved for window controls.",
                  )
                : t(
                    "拖动分隔条，切换文档页签，再收起并恢复辅助区。",
                    "Resize the panes, switch document tabs, then hide and restore the secondary pane.",
                  )}
            </div>
            <div>
              <IqujiButtonLink
                href={
                  (language === "zh" ? "/zh/" : "/") +
                  (windowed ? "review-window" : "review-full")
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("在新标签页中打开", "Open in a new tab")}
              </IqujiButtonLink>
            </div>
          </>
        );
      }
    }
  }
  return (
    <div className="pattern-gallery">
      {picker && (
        <div className="pattern-toolbar pattern-picker">
          <strong>{t("选择示例", "Choose an example")}</strong>
          <IqujiSelect<Pattern>
            aria-label={t("页面模式", "Page pattern")}
            value={pattern}
            options={patternKeys.map((value) => ({
              value,
              label: t(patterns[value][0], patterns[value][1]),
            }))}
            onValueChange={(value) => value && navigate(value)}
          />
        </div>
      )}
      <section
        className="pattern-body pattern-stage"
        aria-label={t(patterns[pattern][0], patterns[pattern][1])}
        tabIndex={-1}
        ref={stage}
      >
        {render()}
      </section>
      <IqujiConfirmDialog
        open={discard !== null}
        title={t("放弃更改？", "Discard changes?")}
        description={t(
          "未保存的编辑内容将丢失。",
          "Your unsaved edits will be lost.",
        )}
        confirmLabel={t("放弃更改", "Discard changes")}
        cancelLabel={t("继续编辑", "Keep editing")}
        closeLabel={t("关闭", "Close")}
        onOpenChange={(open) => {
          if (!open) setDiscard(null);
        }}
        onConfirm={() => {
          if (discard) go(discard);
          setDiscard(null);
          setEdit(null);
          setInvalid(false);
        }}
      />
    </div>
  );
}

export default function PatternGallery({
  language,
  initial,
}: {
  language: "en" | "zh";
  initial?: Pattern;
}) {
  return (
    <div className="pattern-example rp-not-doc">
      <ExampleScope language={language}>
        <Gallery
          key={initial}
          picker={!initial}
          initial={initial ?? "list"}
          language={language}
        />
      </ExampleScope>
    </div>
  );
}
