# 工作台与窗口

普通页面随内容滚动，用 `IqujiAppShell`。审阅文档时，如果需要让文档列表、正文和审阅意见同时可见，并且各自滚动，用 `IqujiWorkbench`。只需要可调宽度的分栏时，可以直接用 `IqujiSplitView`。

## 嵌入文档审阅区

给父容器一个明确的高度。默认的 `heightMode="container"` 占满父容器，适合嵌入页面。工作台独占整个视口时可改用 `"viewport"`。

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiWorkbench } from "@iquji-community/web-component/workbench";

export default function Review() {
  return (
    <div style={{ height: 360 }}>
      <IqujiWorkbench
        heightMode="container"
        labels={{
          navigation: "文档列表",
          primary: "正文",
          secondary: "审阅意见",
          documents: "已打开的意见",
          skipToContent: "跳到正文",
          resizeNavigation: "调整文档列表宽度",
          resizeSecondary: "调整审阅意见宽度",
          focusPrimary: "只看正文",
          focusSecondary: "只看审阅意见",
          restore: "恢复布局",
        }}
        navigation="会议记录"
        primary="下周三讨论初稿。"
        secondary={{
          kind: "documents",
          tabs: [
            { id: "date", label: "日期", content: "请补上具体日期。" },
            { id: "owner", label: "负责人", content: "谁来主持？" },
          ],
        }}
      />
    </div>
  );
}
```

将示例中的文字换成自己的组件。用 `rail` 放全局导航，用 `navigation` 列出当前集合中的文档，`toolbar` 放当前任务的操作。辅助区 `secondary` 有两种用法。

- 只显示一块内容时，传入 `{ kind: "content", content: <Notes /> }`。
- 需要多个页签时，使用 `kind: "documents"`。每项都要有稳定的 `id`。通过 `activeId` 和 `onActiveChange` 控制当前页签。在 `onClose` 中处理未保存的修改，然后从列表移除文档。禁用项无法选中或关闭。

## 缩窄容器，检查各栏是否可用

| 区域 | 初始宽度 | 正常范围 |
| --- | --- | --- |
| 文档列表 | 240px | 180–420px |
| 正文 | 占用剩余空间 | 优先保留 480px |
| 审阅意见 | 420px | 280–640px |

把分栏区域缩到 940px 宽。三栏分别占 180、480 和 280px。继续缩窄时，先收起审阅意见，再收起文档列表。用工具栏按钮可以临时打开收起的区域。容器窄于 480px 时，正文也会随之缩小。重新拉宽，检查各栏是否恢复之前设定的宽度。

`view` 为 `primary` 时隐藏辅助区，导航仍可使用。`split` 允许同时显示主工作区和辅助区。`focus-primary` 和 `focus-secondary` 分别单独显示其中一栏，不会触发系统全屏。缺少辅助区时，`split` 和 `focus-secondary` 回退到 `primary`。

## 保存布局和草稿

- **保存用户偏好。** 用 `defaultValue` 设初始布局，或用 `value` 和 `onChange` 控制布局。持久化时保存 `onChange` 返回的状态。恢复前核对数据版本、宽度是否为有限正数、相应区域是否仍存在。
- **读取实际宽度。** `onLayoutChange` 返回当前各栏宽度。收起的区域宽度为零。将这组数值用于调整图表或编辑器的尺寸，避免覆盖用户保存的宽度。
- **保留草稿。** 隐藏的分栏和页签默认保持挂载。需要用 `unmountOnHide` 释放资源时，将草稿保存在视图外部。

## 检查键盘操作

用 Tab 移到分隔条，按方向键调整宽度，按 Home 或 End 到达当前允许的最小或最大宽度，双击恢复初始宽度。收起分栏后，焦点应回到展开按钮。关闭当前页签后，焦点应移到邻近的可用页签。

用当前语言为区域和按钮命名。工作台快捷键只在工作区内生效，避开可编辑内容、终端输入和输入法合成事件。

## 接入桌面窗口

从 `@iquji-community/web-component/window` 导入 `IqujiWindowTitleBar`，传给工作台的 `titleBar`。用 `windowControlsPlacement` 选择开始侧 `"start"` 或结束侧 `"end"`，用 `windowControlsSpace` 为原生按钮留出空间。启用 `dragRegion` 时，将可点击操作放在 `actions` 或 `windowControls` 中，避开拖动区域。

应用通过宿主实现窗口命令、系统菜单、全局快捷键和原生对话框。
