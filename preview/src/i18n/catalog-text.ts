import type { IqujiLocale } from "@iquji-community/web-i18n";
import type { ComponentPreview, ComponentPreviewId } from "../catalog";
import { CATEGORY_METADATA } from "./locales";

type PreviewText = {
  nameZh: string;
  nameEn: string;
  descZh: string;
  descEn: string;
  keywords: string;
  related: ComponentPreviewId[];
};

export const previewTexts: Record<ComponentPreviewId, PreviewText> = {
  button: {
    nameZh: "按钮",
    nameEn: "Button",
    descZh: "保存、提交或重试时，用动词清楚地标明操作。",
    descEn: "Use a verb to label an action such as Save, Submit or Retry.",
    keywords: "操作 主按钮 加载 禁用 submit action loading variant IqujiButton",
    related: ["icon-button", "button-link"],
  },
  "icon-button": {
    nameZh: "图标按钮",
    nameEn: "Icon button",
    descZh: "在工具栏中用图标表示常用操作，并提供读屏可读的名称。",
    descEn:
      "Keep familiar toolbar actions compact and give each icon an accessible name.",
    keywords: "工具栏 无障碍 图标操作 accessible label toolbar IqujiIconButton",
    related: ["button", "tooltip"],
  },
  "button-link": {
    nameZh: "链接按钮",
    nameEn: "Button link",
    descZh: "将页面跳转突出为主要操作，同时保留链接的浏览器行为。",
    descEn: "Emphasize a destination while preserving native link behavior.",
    keywords: "跳转 导航 超链接 锚点 href anchor navigation IqujiButtonLink",
    related: ["button", "page-header"],
  },
  panel: {
    nameZh: "内容面板",
    nameEn: "Panel",
    descZh: "把标题和相关内容放在同一区域，便于浏览一个完整主题。",
    descEn:
      "Group related content under a heading so readers can scan one topic at a time.",
    keywords: "容器 分区 标题 section card header IqujiPanel",
    related: ["page-header", "split-view"],
  },
  "empty-state": {
    nameZh: "空状态",
    nameEn: "Empty state",
    descZh: "解释列表为何为空，并提供新建或清除筛选的入口。",
    descEn:
      "Explain why a list is empty and offer a way to add an item or clear filters.",
    keywords: "零结果 无数据 占位 no results filters IqujiEmptyState",
    related: ["async-state-frame", "data-table"],
  },
  "loading-state": {
    nameZh: "加载提示",
    nameEn: "Loading indicator",
    descZh: "在内容尚未返回时，告诉用户正在加载什么。",
    descEn:
      "Name the content being fetched while a section waits for its first result.",
    keywords: "等待 加载中 忙碌 spinner busy IqujiLoadingState",
    related: ["skeleton", "progress-bar"],
  },
  "app-shell": {
    nameZh: "应用框架",
    nameEn: "Application shell",
    descZh: "在多个页面间保留品牌、导航和跳到主内容的入口。",
    descEn: "Keep branding, navigation and a skip link in place across pages.",
    keywords: "页面外壳 侧栏 跳转 skip link navigation IqujiAppShell",
    related: ["page-header", "workbench-shell"],
  },
  field: {
    nameZh: "表单字段",
    nameEn: "Field",
    descZh: "将一个控件与其标签、填写提示和校验错误关联。",
    descEn:
      "Connect a control to its label, instructions and validation errors.",
    keywords: "必填 校验 表单项 label validation required IqujiField",
    related: ["input", "textarea"],
  },
  input: {
    nameZh: "单行输入框",
    nameEn: "Text input",
    descZh: "输入名称、搜索词等单行内容，并参与原生表单提交。",
    descEn:
      "Collect a name, search query or other single-line value in a native form.",
    keywords: "文本 搜索 单行 文本框 form text search IqujiInput",
    related: ["field", "textarea"],
  },
  textarea: {
    nameZh: "多行输入框",
    nameEn: "Text area",
    descZh: "编辑备注或说明，保留用户输入的段落和换行。",
    descEn:
      "Edit notes or descriptions while preserving paragraphs and line breaks.",
    keywords: "多行文本 备注 评论 换行 multiline notes IqujiTextarea",
    related: ["input", "editor-presets"],
  },
  select: {
    nameZh: "单选下拉框",
    nameEn: "Select",
    descZh: "从一组选项中选取一个值，可按类别分组。",
    descEn: "Choose one value from a list, optionally grouped by category.",
    keywords: "下拉选择 选项 单选 选择器 dropdown listbox IqujiSelect",
    related: ["radio", "multi-select"],
  },
  "multi-select": {
    nameZh: "多选框",
    nameEn: "Multi-select",
    descZh: "搜索并选择多个值，按需要显示为标签或复选框。",
    descEn:
      "Find and select several values, displaying them as tags or checkboxes.",
    keywords: "搜索多选 全选 取消选择 标签 tags search chips IqujiMultiSelect",
    related: ["select", "checkbox"],
  },
  checkbox: {
    nameZh: "复选框",
    nameEn: "Checkbox",
    descZh: "勾选一个独立条件，或组合多个需要一起提交的选项。",
    descEn:
      "Select an independent condition or combine several choices in one submission.",
    keywords: "勾选 多选 选中 check checked IqujiCheckbox",
    related: ["radio", "switch"],
  },
  radio: {
    nameZh: "单选按钮",
    nameEn: "Radio button",
    descZh: "将互斥选项同时展示，方便比较后选定一项。",
    descEn:
      "Show mutually exclusive options together so people can compare them.",
    keywords: "单选框 单选组 互斥 group checked IqujiRadio",
    related: ["select", "segmented-control"],
  },
  switch: {
    nameZh: "开关",
    nameEn: "Switch",
    descZh: "切换一项立即生效的偏好，并显示当前开关状态。",
    descEn: "Turn a preference on or off and reflect the change immediately.",
    keywords: "启用 禁用 切换 偏好 设置 toggle preference IqujiSwitch",
    related: ["checkbox", "settings-switch-row"],
  },
  "segmented-control": {
    nameZh: "分段选择器",
    nameEn: "Segmented control",
    descZh: "在少量可见选项中选择一个值，例如排序方式。",
    descEn: "Pick one of a few visible values, such as a sort order.",
    keywords: "分段控件 分段按钮 排序 toggle group IqujiSegmentedControl",
    related: ["radio", "tabs"],
  },
  calendar: {
    nameZh: "日历",
    nameEn: "Calendar",
    descZh: "直接在月历上选择日期，并标记不可选的日期。",
    descEn: "Choose a day on a monthly grid with unavailable dates disabled.",
    keywords: "日期选择 月份 今天 禁用日期 month day date IqujiCalendar",
    related: ["date-picker", "field"],
  },
  "date-picker": {
    nameZh: "日期选择器",
    nameEn: "Date picker",
    descZh: "在表单中弹出日历，选择、清空并提交一个日期。",
    descEn:
      "Open a calendar from a form field to choose, clear and submit a date.",
    keywords: "日期框 日历 必填 清除 表单 calendar form IqujiDatePicker",
    related: ["calendar", "field"],
  },
  "color-picker": {
    nameZh: "颜色选择器",
    nameEn: "Color picker",
    descZh: "从预设色板选择颜色，或输入十六进制色值。",
    descEn: "Pick a swatch or enter a custom hexadecimal color.",
    keywords: "调色板 自定义颜色 色值 hex palette swatch IqujiColorPicker",
    related: ["popover", "editor-presets"],
  },
  "emoji-picker": {
    nameZh: "表情选择器",
    nameEn: "Emoji picker",
    descZh: "按名称搜索表情符号，设置或清除当前选择。",
    descEn: "Search emoji by name, then choose or clear a symbol.",
    keywords: "表情包 搜索 图标 emoticon symbol IqujiEmojiPicker",
    related: ["popover", "icons-gallery"],
  },
  "data-table": {
    nameZh: "数据表格",
    nameEn: "Data table",
    descZh: "按列展示结构化记录，在加载、刷新和无结果时保留工具栏。",
    descEn:
      "Arrange records in columns and keep filters available during loading, refresh and empty results.",
    keywords: "表格 列定义 数据列表 TanStack Table rows columns IqujiDataTable",
    related: ["table-frame", "tree-table"],
  },
  tabs: {
    nameZh: "标签页",
    nameEn: "Tabs",
    descZh: "在同一区域切换相关视图，每次显示一个内容面板。",
    descEn: "Switch between related views that share one area of a page.",
    keywords: "页签 选项卡 标签栏 面板 tablist panel IqujiTabs",
    related: ["segmented-control", "document-tabs"],
  },
  pagination: {
    nameZh: "分页器",
    nameEn: "Pagination",
    descZh: "在分批加载的结果之间翻页，并显示当前记录范围。",
    descEn:
      "Move through pages of results and show the current range of records.",
    keywords: "翻页 页码 上一页 下一页 page range IqujiPagination",
    related: ["data-table", "table-frame"],
  },
  "form-steps": {
    nameZh: "表单步骤条",
    nameEn: "Form steps",
    descZh: "显示多步任务的当前位置和已完成步骤。",
    descEn: "Show the current step and completed stages of a multi-step task.",
    keywords: "步骤导航 分步表单 向导 wizard stepper IqujiFormSteps",
    related: ["form-dialog", "progress-bar"],
  },
  "settings-nav": {
    nameZh: "设置导航",
    nameEn: "Settings navigation",
    descZh: "按分组查找设置项，搜索无匹配时提示如何恢复。",
    descEn:
      "Browse settings by group and help people recover from empty searches.",
    keywords: "侧边栏 分类 搜索 偏好 sidebar groups filter IqujiSettingsNav",
    related: ["settings-layout", "settings-content"],
  },
  badge: {
    nameZh: "状态标记",
    nameEn: "Badge",
    descZh: "在记录旁用简短文字标明状态，例如草稿或已完成。",
    descEn: "Place a short status such as Draft or Complete beside a record.",
    keywords: "徽章 角标 状态点 status dot tone IqujiBadge",
    related: ["tag", "alert"],
  },
  tag: {
    nameZh: "标签",
    nameEn: "Tag",
    descZh: "展示分类或筛选条件，可选用交互模式切换选中状态。",
    descEn: "Label a category or make a filter selectable to refine results.",
    keywords: "筛选 选择 标记 分类 chip filter selected IqujiTag",
    related: ["badge", "multi-select"],
  },
  alert: {
    nameZh: "行内提示",
    nameEn: "Alert",
    descZh: "在问题发生的位置说明影响，并给出解决办法。",
    descEn:
      "Explain a problem and how to resolve it next to the affected content.",
    keywords:
      "提示 警告 错误 诊断 横幅 IqujiDiagnosticBanner warning banner IqujiAlert",
    related: ["notification", "async-state-frame"],
  },
  notification: {
    nameZh: "通知",
    nameEn: "Notification",
    descZh: "在不中断当前操作的情况下反馈短暂结果，例如保存成功。",
    descEn:
      "Acknowledge a result such as a successful save without interrupting the current task.",
    keywords:
      "消息 轻提示 通知栏 toast snackbar useIqujiNotification IqujiNotificationProvider",
    related: ["alert", "loading-state"],
  },
  "progress-bar": {
    nameZh: "进度条",
    nameEn: "Progress bar",
    descZh: "展示任务的完成比例，或在总量未知时标明仍在进行。",
    descEn:
      "Show how much work is complete or indicate activity when the total is unknown.",
    keywords:
      "百分比 进度指示器 不确定进度 percent indeterminate IqujiProgressBar",
    related: ["loading-state", "form-steps"],
  },
  timeline: {
    nameZh: "时间线",
    nameEn: "Timeline",
    descZh: "按先后顺序串起事件、发生时间和相关说明。",
    descEn: "Present events in order with their dates and supporting details.",
    keywords: "事件 记录 历史 时间轴 history events IqujiTimeline",
    related: ["log-viewer", "badge"],
  },
  skeleton: {
    nameZh: "骨架屏",
    nameEn: "Skeleton",
    descZh: "在内容加载期间预留与最终排版相近的空间。",
    descEn:
      "Reserve space in the shape of incoming content to reduce layout shifts.",
    keywords: "占位 加载 骨架 占位符 placeholder loading IqujiSkeleton",
    related: ["loading-state", "async-state-frame"],
  },
  "async-state-frame": {
    nameZh: "异步状态",
    nameEn: "Async states",
    descZh: "统一处理首次加载、空结果、失败与刷新，刷新时保留旧内容。",
    descEn:
      "Handle loading, empty results and errors while keeping current content visible during refresh.",
    keywords:
      "异步加载 请求 重试 无数据 error retry refreshing IqujiAsyncStateFrame",
    related: ["empty-state", "loading-state"],
  },
  "log-viewer": {
    nameZh: "日志查看器",
    nameEn: "Log viewer",
    descZh: "查看、换行或复制日志，利用行号和时间定位事件。",
    descEn:
      "Read, wrap and copy log output using line numbers and timestamps to locate events.",
    keywords:
      "解析 复制 日志输出 时间戳 parseIqujiLogLine console logs IqujiLogViewer",
    related: ["terminal", "timeline"],
  },
  tooltip: {
    nameZh: "文字提示",
    nameEn: "Tooltip",
    descZh: "在悬停或聚焦时为控件补充简短说明。",
    descEn: "Add a short explanation when a control is hovered or focused.",
    keywords:
      "悬浮提示 工具提示 气泡 IqujiActionTooltipProvider hover hint IqujiTooltip",
    related: ["icon-button", "popover"],
  },
  popover: {
    nameZh: "气泡弹层",
    nameEn: "Popover",
    descZh: "在触发控件旁展示小段详情或就地编辑选项。",
    descEn:
      "Show contextual details or a short editing task next to its trigger.",
    keywords: "弹出层 浮层 气泡卡片 popup anchor IqujiPopover",
    related: ["tooltip", "dropdown-menu"],
  },
  tour: {
    nameZh: "分步引导",
    nameEn: "Guided tour",
    descZh: "逐步指出界面中的关键控件，帮助用户完成首次操作。",
    descEn: "Point out key controls one step at a time during a first visit.",
    keywords: "新手引导 导览 步骤 onboarding walkthrough IqujiTour",
    related: ["popover", "form-steps"],
  },
  "dropdown-menu": {
    nameZh: "下拉菜单",
    nameEn: "Dropdown menu",
    descZh: "把与当前对象相关的低频命令收进同一个菜单。",
    descEn: "Group less frequent commands for the current item in one menu.",
    keywords: "更多操作 命令 菜单项 actions context menu IqujiDropdownMenu",
    related: ["popover", "select"],
  },
  dialog: {
    nameZh: "对话框",
    nameEn: "Dialog",
    descZh: "暂时将焦点移到一项需要先完成或取消的任务。",
    descEn:
      "Focus attention on a short task that needs completion or dismissal.",
    keywords: "模态框 弹窗 对话窗 modal popup IqujiDialog",
    related: ["confirm-dialog", "drawer"],
  },
  drawer: {
    nameZh: "抽屉",
    nameEn: "Drawer",
    descZh: "从侧边展开详情或较长表单，保留原页面的上下文。",
    descEn:
      "Open details or a longer form from the side while keeping the page in view.",
    keywords: "侧滑面板 侧边栏 详情 sheet side panel IqujiDrawer",
    related: ["dialog", "form-dialog"],
  },
  "confirm-dialog": {
    nameZh: "确认对话框",
    nameEn: "Confirmation dialog",
    descZh: "在执行高影响操作前，明确说明后果并让用户确认或取消。",
    descEn:
      "Describe the consequence of a high-impact action and let people confirm or cancel.",
    keywords:
      "删除确认 二次确认 危险操作 destructive delete IqujiConfirmDialog",
    related: ["dialog", "alert"],
  },
  "form-dialog": {
    nameZh: "表单对话框",
    nameEn: "Form dialog",
    descZh: "在弹窗中编辑表单，需要更多空间时可展开。",
    descEn: "Edit a form in a dialog that expands when more room is needed.",
    keywords: "弹窗表单 编辑 展开 modal expand IqujiFormDialog",
    related: ["dialog", "field"],
  },
  "search-dialog": {
    nameZh: "搜索对话框",
    nameEn: "Search dialog",
    descZh: "按关键词筛选分组结果，用键盘快速打开目标。",
    descEn: "Filter grouped results and open a match from the keyboard.",
    keywords: "命令面板 快速搜索 搜索框 command palette IqujiSearchDialog",
    related: ["dialog", "input"],
  },
  "overlay-scope": {
    nameZh: "浮层作用域",
    nameEn: "Overlay scope",
    descZh: "指定浮层挂载位置，让弹出内容沿用所在区域的主题。",
    descEn: "Mount overlays in a chosen host so they inherit its local theme.",
    keywords:
      "挂载点 传送门 层级 IqujiOverlayProvider useIqujiOverlayContainer portal container IqujiOverlayScopeProvider",
    related: ["popover", "theme-preferences"],
  },
  "page-header": {
    nameZh: "页头",
    nameEn: "Page header",
    descZh: "把页面标题、必要背景和当前任务的主要操作放在一起。",
    descEn: "Pair the page title with essential context and the main action.",
    keywords: "页面标题 页眉 操作区 heading title actions IqujiPageHeader",
    related: ["app-shell", "settings-content"],
  },
  "table-frame": {
    nameZh: "表格容器",
    nameEn: "Table frame",
    descZh: "为自定义表格保留工具栏、滚动区域和加载状态。",
    descEn:
      "Give a custom table a toolbar, a scrolling region and a busy state.",
    keywords: "表格框架 工具栏 滚动 表头 toolbar busy IqujiTableFrame",
    related: ["data-table", "scroll-area"],
  },
  "scroll-area": {
    nameZh: "滚动区域",
    nameEn: "Scroll area",
    descZh: "限制长内容的高度或宽度，并为可滚动区域提供名称。",
    descEn:
      "Constrain long content to a named region that can scroll independently.",
    keywords: "滚动条 溢出 滚动容器 overflow scrollbar IqujiScrollArea",
    related: ["table-frame", "panel"],
  },
  "split-view": {
    nameZh: "分栏视图",
    nameEn: "Split view",
    descZh: "让导航、主内容与辅助内容共享可用宽度，并允许调整分栏。",
    descEn:
      "Divide available space between navigation, primary content and a resizable secondary pane.",
    keywords: "分隔条 调整大小 拖动 面板 divider resize panes IqujiSplitView",
    related: ["workbench", "workbench-shell"],
  },
  "settings-layout": {
    nameZh: "设置布局",
    nameEn: "Settings layout",
    descZh: "将分类导航与设置内容并排组织，在窄屏上调整排列。",
    descEn:
      "Arrange settings navigation and content side by side and adapt them to narrow screens.",
    keywords: "设置页 导航 布局 preferences columns IqujiSettingsLayout",
    related: ["settings-nav", "settings-content"],
  },
  "settings-content": {
    nameZh: "设置内容区",
    nameEn: "Settings content",
    descZh: "为当前设置类别提供标题、说明和统一的操作区。",
    descEn:
      "Introduce a settings category with a heading, guidance and shared actions.",
    keywords: "偏好设置 页面标题 容器 preferences heading IqujiSettingsContent",
    related: ["settings-section", "settings-layout"],
  },
  "settings-section": {
    nameZh: "设置分组",
    nameEn: "Settings section",
    descZh: "在同一标题下组织影响同一项任务的设置。",
    descEn: "Group preferences that affect the same task under one heading.",
    keywords: "偏好设置 分类 设置组 group preferences IqujiSettingsSection",
    related: ["settings-content", "settings-row"],
  },
  "settings-row": {
    nameZh: "设置行",
    nameEn: "Settings row",
    descZh: "让自定义控件与对应的设置名称和说明保持关联。",
    descEn: "Associate a custom control with its setting name and explanation.",
    keywords: "偏好设置 自定义控件 标签 行 control label IqujiSettingsRow",
    related: ["settings-select-row", "settings-switch-row"],
  },
  "settings-switch-row": {
    nameZh: "开关设置行",
    nameEn: "Switch setting",
    descZh: "将可以立即生效的偏好与开关组合在一行。",
    descEn: "Place an on/off preference and its switch in a single row.",
    keywords: "偏好设置 开关行 启用 switch toggle IqujiSettingsSwitchRow",
    related: ["switch", "settings-row"],
  },
  "settings-select-row": {
    nameZh: "下拉设置行",
    nameEn: "Select setting",
    descZh: "在设置名称旁列出可供选择的值，例如语言或密度。",
    descEn:
      "Offer a list of values for a preference such as language or density.",
    keywords: "下拉选择 设置行 选择框 preference select IqujiSettingsSelectRow",
    related: ["select", "settings-row"],
  },
  "settings-action-row": {
    nameZh: "操作设置行",
    nameEn: "Action setting",
    descZh: "把当前值与修改、重置等独立操作并排展示。",
    descEn:
      "Show a current value beside an explicit command to change or reset it.",
    keywords: "偏好设置 操作行 重置 action button IqujiSettingsActionRow",
    related: ["settings-row", "confirm-dialog"],
  },
  "workbench-shell": {
    nameZh: "工作台框架",
    nameEn: "Workbench shell",
    descZh: "为固定工作区域安排标题栏、侧边导航、工具栏和状态栏。",
    descEn:
      "Arrange title, navigation, tools and status around a fixed work area.",
    keywords: "工作区 桌面外壳 容器 desktop viewport IqujiWorkbenchShell",
    related: ["workbench", "app-shell"],
  },
  "window-title-bar": {
    nameZh: "窗口标题栏",
    nameEn: "Window title bar",
    descZh: "为宿主窗口预留系统按钮和拖动区域，分开排列标题与操作。",
    descEn:
      "Reserve space for native controls and separate drag regions from window actions.",
    keywords: "窗口装饰 拖拽 系统按钮 desktop chrome drag IqujiWindowTitleBar",
    related: ["workbench-shell", "icon-button"],
  },
  "document-tabs": {
    nameZh: "文档页签",
    nameEn: "Document tabs",
    descZh: "在多个文档之间切换，按需新增或关闭页签。",
    descEn: "Switch between open documents and optionally add or close tabs.",
    keywords: "多文档 标签页 关闭页签 新建 closable tabs IqujiDocumentTabs",
    related: ["tabs", "new-tab-page"],
  },
  workbench: {
    nameZh: "工作台",
    nameEn: "Workbench",
    descZh: "在持续操作中同时查看导航、主任务和文档，按需切换聚焦模式。",
    descEn:
      "Work across navigation, primary content and documents, with focus modes for individual panes.",
    keywords:
      "工作区 桌面 分栏 多文档 聚焦 workspace desktop split IqujiWorkbench",
    related: ["split-view", "document-tabs"],
  },
  "new-tab-page": {
    nameZh: "新建标签页",
    nameEn: "New tab page",
    descZh: "在空白页签中列出可新建的文档类型或可打开的内容。",
    descEn: "Offer document types or shortcuts when a new tab opens.",
    keywords: "新建文档 快捷入口 空白页 start page templates IqujiNewTabPage",
    related: ["document-tabs", "empty-state"],
  },
  "navigation-rail": {
    nameZh: "侧边导航栏",
    nameEn: "Navigation rail",
    descZh: "用一列带名称的图标切换主要区域，并突出当前位置。",
    descEn:
      "Switch between main sections using a column of labelled icons and highlight the current section.",
    keywords: "侧栏 竖向导航 图标栏 sidebar vertical IqujiNavigationRail",
    related: ["workbench-shell", "app-shell"],
  },
  "account-card": {
    nameZh: "账户卡片",
    nameEn: "Account card",
    descZh: "汇总账户名称、用量和常用账户操作。",
    descEn: "Show an account name, usage and common actions in one place.",
    keywords: "用户 头像 资料 配额 user profile quota avatar IqujiAccountCard",
    related: ["account-popover", "progress-bar"],
  },
  "account-popover": {
    nameZh: "账户菜单",
    nameEn: "Account popover",
    descZh: "从头像或账户按钮打开个人信息与相关操作。",
    descEn:
      "Open account details and actions from an avatar or profile button.",
    keywords: "用户头像 帐号菜单 profile user menu IqujiAccountPopover",
    related: ["account-card", "popover"],
  },
  "editor-presets": {
    nameZh: "文本与富文本编辑器",
    nameEn: "Text and rich text editors",
    descZh: "按文档格式选择源码编辑、语法高亮、预览或富文本工具。",
    descEn:
      "Choose syntax highlighting, Markdown preview or rich text tools to suit the document.",
    keywords:
      "代码编辑器 格式化 诊断 IqujiTextEditor IqujiRichTextEditor CodeMirror Tiptap Markdown JSON YAML TOML",
    related: ["textarea", "color-picker"],
  },
  "i18n-provider": {
    nameZh: "语言与翻译",
    nameEn: "Language and translation",
    descZh: "从词典选择语言，处理缺失译文并插入动态内容。",
    descEn:
      "Choose a locale from message catalogs, resolve fallbacks and interpolate values.",
    keywords:
      "国际化 多语言 字典 插值 IqujiLocaleProvider useIqujiLocale i18n locale",
    related: ["theme-preferences", "settings-select-row"],
  },
  "icons-gallery": {
    nameZh: "图标库",
    nameEn: "Icon library",
    descZh: "按名称查找图标，区分装饰用途和需要读屏朗读的含义。",
    descEn:
      "Find icons by name and decide which ones need an accessible label.",
    keywords: "图标集 矢量图标 无障碍 Lucide SVG IqujiIcon",
    related: ["icon-button", "tooltip"],
  },
  "motion-provider": {
    nameZh: "动效偏好",
    nameEn: "Motion preferences",
    descZh: "复用过渡时长与缓动曲线，适配系统减少动态效果的偏好。",
    descEn:
      "Reuse transition durations and easing curves while respecting reduced motion preferences.",
    keywords: "动画 过渡 缓动 Framer Motion IqujiMotionProvider reduced motion",
    related: ["theme-preferences", "theme-appearance"],
  },
  "network-transport": {
    nameZh: "网络请求",
    nameEn: "HTTP and JSON requests",
    descZh: "发送请求，统一处理超时、取消和响应错误。",
    descEn:
      "Send requests and handle timeouts, cancellation and response errors consistently.",
    keywords:
      "传输 请求 网络错误 fetch createIqujiHttpTransport createIqujiJsonTransport timeout abort",
    related: ["query-client", "async-state-frame"],
  },
  terminal: {
    nameZh: "终端视图",
    nameEn: "Terminal",
    descZh: "在可调整大小的区域中显示字节流，并将键盘输入交给连接适配器。",
    descEn:
      "Display a byte stream in a resizable terminal and forward keyboard input to a connection adapter.",
    keywords: "控制台 命令行 字节流 xterm shell resize IqujiTerminal",
    related: ["terminal-connection", "log-viewer"],
  },
  "terminal-connection": {
    nameZh: "终端连接",
    nameEn: "Terminal connection",
    descZh: "通过内存回显演示终端输入、尺寸变化和断开连接的处理方式。",
    descEn:
      "Use an in-memory echo session to explore input, resize and disconnect events.",
    keywords:
      "回显 模拟会话 连接适配器 WebSocket createIqujiTerminalConnection transport mock",
    related: ["terminal", "network-transport"],
  },
  "query-client": {
    nameZh: "查询与缓存",
    nameEn: "Queries and caching",
    descZh: "配置查询缓存和失败重试，在组件树内共享查询客户端。",
    descEn:
      "Configure caching and retry behavior for a query client shared by a React subtree.",
    keywords:
      "数据请求 重试 TanStack Query React Query IqujiQueryProvider createIqujiQueryClient",
    related: ["network-transport", "async-state-frame"],
  },
  "theme-preferences": {
    nameZh: "主题与显示密度",
    nameEn: "Theme and display density",
    descZh: "切换浅色、深色或跟随系统的主题，调整控件高度和间距。",
    descEn:
      "Choose light, dark or system mode and adjust control height and spacing.",
    keywords:
      "深色 暗色 浅色 首帧 主题变量 IqujiThemeProvider IqujiThemeScope useIqujiTheme prepaint tokens",
    related: ["theme-appearance", "motion-provider"],
  },
  "theme-appearance": {
    nameZh: "主题外观",
    nameEn: "Theme appearance",
    descZh:
      "打开右上角的「外观」面板，选一种风格，再调整品牌色、圆角、阴影和密度。试试下面的表单，满意后就可以复制 CSS。",
    descEn:
      "Open Appearance at the top right. Pick a style, adjust the brand color, corners, shadows and density, then try the form and copy the CSS.",
    keywords: "质感 主题外观 样式 flat frosted appearance CSS",
    related: ["theme-preferences", "panel"],
  },
  tree: {
    nameZh: "目录树",
    nameEn: "Directory tree",
    descZh: "展开文件夹，按目录层级查找并选择文档。",
    descEn:
      "Expand folders to find and select a document in a directory hierarchy.",
    keywords:
      "树控件 导航 目录树 文件夹 树形导航 节点 treeview hierarchy IqujiTree",
    related: ["tree-list", "tree-table"],
  },
  "tree-list": {
    nameZh: "树形列表",
    nameEn: "Tree list",
    descZh: "以可展开的列表查看父子条目及每条记录的补充信息。",
    descEn:
      "Browse nested entries and their supporting details in an expandable list.",
    keywords: "层级列表 节点 展开 nested list hierarchy IqujiTreeList",
    related: ["tree", "tree-table"],
  },
  "tree-table": {
    nameZh: "树形表格",
    nameEn: "Tree table",
    descZh: "展开父级记录，在多列中比较同一层级的值。",
    descEn: "Expand parent rows and compare related records across columns.",
    keywords: "树表格 层级数据 展开行 treegrid hierarchy IqujiTreeTable",
    related: ["tree-list", "data-table"],
  },
};

export function getPreviewText(
  preview: Pick<ComponentPreview, "id">,
  locale: IqujiLocale,
) {
  const { nameZh, nameEn, descZh, descEn } = previewTexts[preview.id];
  return locale === "zh-CN"
    ? { name: nameZh, description: descZh }
    : { name: nameEn, description: descEn };
}

export function matchesPreviewSearch(preview: ComponentPreview, query: string) {
  const { nameZh, nameEn, descZh, descEn, keywords } = previewTexts[preview.id];
  const category = CATEGORY_METADATA[preview.category];
  const haystack = [
    nameZh,
    nameEn,
    descZh,
    descEn,
    preview.id,
    keywords,
    category.nameZh,
    category.nameEn,
  ]
    .join(" ")
    .toLocaleLowerCase();
  return query
    .trim()
    .toLocaleLowerCase()
    .split(/\s+/u)
    .every((term) => haystack.includes(term));
}
