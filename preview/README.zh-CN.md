# Community Web 文档与交互示例

[English](README.md) · [打开中文文档](https://community-web.iquji.com/zh/)

文档站使用 Rspress 构建。第一次使用 Community Web，可以先[安装组件和主题](https://community-web.iquji.com/zh/install)，再[创建第一个页面](https://community-web.iquji.com/zh/first-page)，试试提交和校验表单。

## 按任务查找示例

| 我想做什么 | 从哪里开始 |
| --- | --- |
| 找到一个控件并查看代码 | 在[全部组件](https://community-web.iquji.com/zh/components)中按中文、英文或 API 名称查找。 |
| 展示有层级的文档 | 用[目录树](https://community-web.iquji.com/zh/example-tree)找文件，用[树形列表](https://community-web.iquji.com/zh/example-tree-list)读摘要，用[树形表格](https://community-web.iquji.com/zh/example-tree-table)按列比较。 |
| 组合完整页面 | 浏览[页面示例](https://community-web.iquji.com/zh/patterns)，比较列表、详情和设置等页面的布局。 |
| 调整控件大小和间距 | 在[主题与显示密度](https://community-web.iquji.com/zh/example-theme-preferences)中切换明暗主题和三档密度。 |
| 编辑内容或查询数据 | 试用[编辑器](https://community-web.iquji.com/zh/example-editor-presets)和[数据查询](https://community-web.iquji.com/zh/example-query-client)。 |

文档审阅示例提供[普通页面](https://community-web.iquji.com/zh/review-page)、[全页工作台](https://community-web.iquji.com/zh/review-full)和[窗口模式](https://community-web.iquji.com/zh/review-window)。打开一份文档，修改正文，再切换页签。要把工作台放进已有页面，可参考[嵌入示例](https://community-web.iquji.com/zh/example-workbench)。

## 本地预览

按[贡献指南](../CONTRIBUTING.md)准备开发环境。首次运行时，从仓库根目录执行以下命令。`bun run check` 会构建各包和文档，并使用 Chromium 验证独立应用。

```sh
bun install --frozen-lockfile
bunx --no-install playwright install chromium
bun run check
cd preview
bun run dev
```

打开终端中显示的地址。再次启动时，在 `preview` 目录执行 `bun run dev` 即可。修改文档或示例后，在同一目录执行 `bun run build`，重新生成站点并检查中英文页面。

## 查阅指定版本

从 1.0.0 起，稳定版本提供[双语静态指南](https://community-web.iquji.com/versions/v1.0.0/zh.html)。Pages 获取完整历史，从当前分支可达的稳定版本标签读取指南、各包 README 和 API 快照。当前版本还没有对应标签时，使用本地源码生成指南。互动示例始终随当前站点更新。
