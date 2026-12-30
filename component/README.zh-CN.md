# @iquji-community/web-component

[English](README.md)

用于表单、表格、对话框、导航和日志的 React 组件。

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-component @iquji-community/web-theme
```

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiButton } from "@iquji-community/web-component";

export function SaveButton() {
  return <IqujiButton type="submit">保存</IqujiButton>;
}
```

按钮进入 `loading` 状态时保留原有文案，通过附近的 `role="status"` 区域播报进度和结果。对话框和抽屉优先使用可见的 `title`。省略标题时，分别为面板和关闭操作命名。

```tsx
<IqujiDrawer open={open} onOpenChange={setOpen} aria-label="预览" closeLabel="关闭预览">
  {content}
</IqujiDrawer>
```

## 按需选择入口

根入口提供常用控件和 IqujiNavigationRail。页面标题 IqujiPageHeader、表单、设置和搜索组合从 `/patterns` 导入。应用框架 IqujiAppShell 和设置布局 IqujiSettingsLayout 位于 `/layouts`。工作台 IqujiWorkbench、分栏 IqujiSplitView 和页签 IqujiDocumentTabs 位于 `/workbench`。窗口装饰与日志分别使用 `/window` 和 `/log-viewer`。使用 `/data-table` 时安装 @tanstack/react-table 8.21.3。

浏览文件夹用 `IqujiTree`，每行还要显示说明、状态或操作时用 `IqujiTreeList`。两者都从根入口导入。需要按列排序时，从 `/data-table` 导入 `IqujiTreeTable`。三者共用 `items`、`getId`、`getLabel`、`getChildren`，节点标识在整棵树中保持唯一。

先加载主题变量，再导入完整 styles.css，或使用 core.css 搭配 patterns.css、workbench.css 等领域样式。局部偏好使用 IqujiThemeScope，浮层挂载在相同作用域。为图标按钮提供可访问名称，关闭控件后恢复键盘焦点。

从已安装的 design.json 读取签名、迁移说明、页面模式和工作台指南。[文档审阅示例](https://community-web.iquji.com/zh/review-full) 展示受控布局和本地草稿。
