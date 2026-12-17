# 使用组件设计页面

以文档列表为例。读者打开页面后，先要知道自己正在查看哪些文档，然后筛选、打开或新建一份文档。把标题、当前范围和“新建文档”放在页首，把搜索框与结果放在一起。筛选后没有匹配项时，原地提供“清除筛选”。

## 信息与操作层次

1. **交代当前对象。** 用 `IqujiPageHeader` 展示标题、必要的状态和主要操作。标题能独立表达页面内容时，可以省去副标题。
2. **让条件紧贴结果。** 在列表上方放搜索、筛选和结果数。刷新期间保留已有行，让用户继续阅读。
3. **按操作频率安排位置。** 将常用操作放在对象旁，低频操作放进菜单，选中记录后再显示批量命令。
4. **单独说明风险。** 默认主色为 `#8c1c21`。删除等高风险操作还应明确写出动作和后果，在最后确认时使用危险操作样式。

## 选择控件

| 任务 | 适合的组件 | 示例 |
| --- | --- | --- |
| 修改当前内容 | 按钮 | 保存草稿 |
| 前往其他页面 | 链接或链接按钮 | 查看版本记录 |
| 从少量选项中选一个值 | 分段选择器 | 按名称或日期排序 |
| 切换同一位置的内容 | 标签页 | 正文与修订记录 |
| 在多个可关闭的文档间切换 | 文档页签 | 同时审阅两份草稿 |
| 浏览文件夹和文档 | 目录树 | 展开文件夹寻找草稿 |
| 逐项阅读分层记录的说明 | 树形列表 | 查看文档摘要与更新时间 |
| 按列比较分层记录 | 树形表格 | 比较同一文件夹下文档的大小和状态 |

## 强制交互约束

- 从软件包的公开入口导入。受控值与变更回调成对提供，非受控模式只设置初始值。应用负责路由、权限、保存策略、内容与原生窗口操作。
- 让每个字段都有可见的名称，并关联填写说明和错误。图标按钮也需要能说明动作和对象的名称，例如“关闭草稿”。
- 用 Tab 和 Shift+Tab 走完任务。检查键盘焦点清晰可见，隐藏区域不可进入，关闭弹窗后焦点回到有效控件。
- 用文字说明状态，加载失败后提供恢复操作。提交失败保留已填内容。尊重系统的减少动态效果偏好。
- 根据实际渲染的背景检查对比度。普通正文至少为 4.5∶1，必要控件边界和焦点指示至少为 3∶1。

## 推荐组合

常规正文可从 14–16px 起步。间距以 4px 为基准，同组元素靠近，分组之间留出更多空间。先用标题、间距和分隔线组织页面。只有需要独立边界的内容才使用面板，避免层层嵌套。

同一组决策保留一个主要按钮。只有需要特别留意的变化才使用状态标记。普通页面保留一个主滚动区域，工作台可以让不同分栏独立滚动。

## 主题与显示密度

先加载主题变量，再加载组件样式。根级 `IqujiThemeProvider` 可以同步整页偏好。嵌入区域使用 `IqujiThemeScope`，并通过 `IqujiOverlayScopeProvider` 将浮层挂载到同一主题内。

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/styles.css";
import { IqujiThemeScope } from "@iquji-community/web-theme";
import { IqujiButton } from "@iquji-community/web-component";

export default function Example() {
  return (
    <IqujiThemeScope data-brand="example" density="compact">
      <IqujiButton>保存草稿</IqujiButton>
    </IqujiThemeScope>
  );
}
```

紧凑、标准、宽松模式下的常规控件高度分别为 36、44、52px。主题控制明暗，显示密度控制高度和间距，外观控制表面质感。可以独立调整这些选项。下面的示例只在 `data-brand="example"` 区域内覆盖品牌色和圆角。

```css
[data-brand="example"] {
  --iquji-color-action-primary: #2457a7;
  --iquji-color-action-primary-hover: #1d4688;
  --iquji-color-accent: #2457a7;
  --iquji-color-accent-soft: #eaf1ff;
  --iquji-color-focus: #2457a7;
  --iquji-radius-md: 8px;
}
[data-brand="example"][data-theme="dark"] {
  --iquji-color-accent: #a9caff;
  --iquji-color-accent-soft: #182e4b;
  --iquji-color-focus: #a9caff;
}
```

## 在自己的应用里使用外观设置

打开文档右上角的“外观”，选一种风格并调整品牌色、圆角、阴影和密度。点击“复制 CSS”，将得到的变量保存在自己的样式表中，放在主题和组件样式之后加载。风格模板只保存在文档站。应用无需引入文档站代码或安装新的包。

默认选择器覆盖页面根节点和每个 `IqujiThemeScope`。如需局部效果，把选择器中的 `:is(:root, [data-iquji-theme-scope])` 换成上例的 `[data-brand="example"]`，并让弹窗挂载到该区域。切换风格时替换整段变量，移除这段样式即可恢复默认值。

如果某个区域已设置 `density="compact"` 或 `density="spacious"`，它会保留自己的控件高度和间距。要让该区域跟随复制的密度变量，请将它的 `density` 设为 `"standard"`。

按钮和输入框分别使用 `--iquji-control-shadow` 和 `--iquji-field-shadow`。面板通过 `--iquji-surface-sheen` 和 `--iquji-surface-backdrop-filter` 控制光泽与模糊。工具会根据品牌色调整按钮底色和链接明度，便于阅读。请在实际页面中检查浅色、深色和减少透明度的效果。

## 交付前检查

分别在明暗主题中试用主操作和危险操作。缩窄窗口，换成长标题，检查操作按钮和弹层能否访问。逐项检查默认、悬停、键盘聚焦、按下、选中、禁用、加载、校验失败、成功、无结果、请求失败和刷新状态。通过当前安装包的 `design.json` 核对公开接口和随版本分发的本地指南。
