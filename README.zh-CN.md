# IQuji Community Web

面向 **Web 与桌面应用的开源 React 和 TypeScript UI 工具包**。用表单、数据表、可调分栏工作台、代码编辑器、富文本编辑器及终端构建管理后台和开发者工具。

[在线工作台](https://community-web.iquji.com/zh/review-full) · [组件文档](https://community-web.iquji.com/zh/components) · [快速开始](#快速开始) · [变更记录](CHANGELOG.md) · [MIT](LICENSE) · [English](README.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="qa/snapshots/window.png">
  <img src="qa/snapshots/review.png" alt="React 文档审阅工作台，包含导航树、可调宽度的正文区域和带标签页的审阅笔记">
</picture>

打开[文档审阅示例](https://community-web.iquji.com/zh/review-full)，调整分栏宽度、编辑草稿并切换标签页。缩小窗口，观察工作台如何为正文腾出空间。还可以试试[桌面窗口布局](https://community-web.iquji.com/zh/review-window)。

## 适用场景

- **管理后台**。组合[仪表盘布局](https://community-web.iquji.com/zh/pattern-dashboard)、[数据表](https://community-web.iquji.com/zh/example-data-table)和[编辑表单](https://community-web.iquji.com/zh/pattern-edit)，在不同页面中复用筛选、选择和校验控件。
- **文档工作区**。可以单独引入[分栏视图](https://community-web.iquji.com/zh/example-split-view)，也可以搭建完整的[工作台](docs/workbench.zh-CN.md)。用户可以通过键盘调整分栏宽度和切换标签页。非活动标签页默认保持挂载，切换文档时可以保留本地草稿。
- **开发者工具**。按需安装独立的软件包，嵌入[代码或富文本编辑器](https://community-web.iquji.com/zh/example-editor-presets)、[日志查看器](https://community-web.iquji.com/zh/example-log-viewer)或[交互式终端](https://community-web.iquji.com/zh/example-terminal)。

## 快速开始

在使用 React 和 React DOM 19.2.4 的项目中安装以下依赖。构建环境需支持 ESM 和 CSS 导入，Community Web 各包应保持版本一致。

```sh
npm install @iquji-community/web-component@1.2.0 @iquji-community/web-theme@1.2.0
```

先加载主题令牌，再加载组件样式。在表单中使用 `SaveAction` 并传入保存回调。按钮在局部主题中跟随系统切换浅色与深色。

```tsx
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-component/core.css";
import { IqujiButton } from "@iquji-community/web-component";
import { IqujiThemeScope } from "@iquji-community/web-theme";

export function SaveAction({ onSave }: { onSave: () => void }) {
  return (
    <IqujiThemeScope preset="iquji" defaultMode="system" density="standard">
      <IqujiButton onClick={onSave}>保存草稿</IqujiButton>
    </IqujiThemeScope>
  );
}
```

需要完整组件样式时，将 `core.css` 替换为 `styles.css`。搭建更复杂的界面时，可先选择[页面模式](docs/patterns.zh-CN.md)，再按[组件指南](component/README.zh-CN.md)引入对应的组件和样式。

## 主题与无障碍

在浅色、深色或跟随系统的模式下体验 [16 种预设](https://community-web.iquji.com/zh/example-theme-preferences)。密度可单独设为 `compact`、`standard` 或 `spacious`。通过 [CSS 设计令牌](theme/README.zh-CN.md)调整默认强调色 `#8c1c21`、排版和圆角。

用 `IqujiThemeProvider` 设置应用主题，用 `IqujiThemeScope` 为局部区域定制外观。若弹窗或菜单使用 Portal，请将 [`IqujiOverlayScopeProvider`](https://community-web.iquji.com/zh/example-overlay-scope) 指向该区域内的容器。无障碍名称、焦点管理与减少动态效果见[组件使用规范](UI.md#组件使用规范)，验证范围与限制见 [1.2.0 设计体系审计](docs/visual-review.zh-CN.md)。

## 包与用途

| 包 | 用途 |
| --- | --- |
| [`@iquji-community/web-component`](component/README.zh-CN.md) | 表单、操作和浮层。通过 `/patterns`、`/layouts`、`/workbench`、`/window`、`/log-viewer` 和 `/data-table` 按需引入组合与专业能力。 |
| [`@iquji-community/web-theme`](theme/README.zh-CN.md) | 设计变量、局部主题、系统偏好及密度。 |
| [`@iquji-community/web-theme-appearance`](appearance/README.zh-CN.md) | 可选的平面和磨砂外观。 |
| [`@iquji-community/web-icons`](icons/README.zh-CN.md) | 装饰图标和带无障碍标签的语义图标。 |
| [`@iquji-community/web-motion`](motion/README.zh-CN.md) | 动效预设和减少动态效果偏好。 |
| [`@iquji-community/web-editor`](editor/README.zh-CN.md) | 共享编辑区布局，`/text` 提供 CodeMirror，`/rich-text` 提供 Tiptap。 |
| [`@iquji-community/web-terminal`](terminal/README.zh-CN.md) | 字节流终端及 `/transport` 下可选的同源 WebSocket 适配器。 |
| [`@iquji-community/web-network`](network/README.zh-CN.md) | HTTP 与 JSON 请求、超时、取消和 `/test-support` 测试工具。 |
| [`@iquji-community/web-query`](query/README.zh-CN.md) | TanStack Query 客户端、Provider 和可配置的重试策略。 |
| [`@iquji-community/web-i18n`](i18n/README.zh-CN.md) | 根据词典解析语言，提供消息回退与插值。 |

每个包都导出 `./design.json`，包含版本、公开入口和随包分发的指南路径。跨版本升级时请查阅[升级指南](docs/migration.zh-CN.md)。

## 平台与依赖

- **Web**。交互控件需要支持 DOM 的浏览器或桌面 WebView。[浏览器检查](qa/README.zh-CN.md)覆盖 Chromium、Firefox 和 WebKit。[桌面布局](https://community-web.iquji.com/zh/pattern-desktop)将窗口操作交给宿主应用处理。
- **同级依赖**。如果包管理器需要手动安装同级依赖，快速开始示例还需引入 `@base-ui/react@1.3.0` 和 `lucide-react@0.468.0`。使用 `/data-table` 时还需 `@tanstack/react-table@8.21.3`。
- **终端**。[React 终端组件](terminal/README.zh-CN.md)负责字节流的收发与显示。宿主应用负责连接运行进程和处理授权。

## 社区与许可

[贡献指南](CONTRIBUTING.md) · [反馈问题](https://github.com/haydardsx/iquji-community-web/issues) · [版本标签](https://github.com/haydardsx/iquji-community-web/tags) · [质量检查](docs/quality.zh-CN.md)

<details>
<summary>从源码构建、测试与发布</summary>

欢迎在自己的 Fork 中从 `main` 创建分支，使用 GitHub noreply 邮箱提交改动，并向上游 `main` 发起 PR。CI 以只读权限运行，维护者负责审查和合入。分支命名、提交标题、可选 Git 钩子及界面验收见[贡献指南](CONTRIBUTING.md)。

使用 Bun 1.3.14、Node.js 24、npm、Git 和 Python 3.10 或更高版本。在仓库根目录执行下列命令，构建所有包及文档、运行测试，并在临时消费者工程中验证打包制品。

```sh
bun install --frozen-lockfile
bunx --no-install playwright install --with-deps chromium
bun run check
```

完整发布检查还需要 Firefox、WebKit 和 Docker。浏览器交互、无障碍扫描与截图基准见[浏览器与视觉检查](qa/README.zh-CN.md)。

### 发布

PR 与合并队列通过 `bun run check:quick` 检查受影响的包及其本地依赖。源码检查保留依赖架构验证，所有公开包均已构建时再核对完整 API 快照。纯文档和工作流改动运行策略测试。受保护的 `main` 每次推送均执行 `bun run check:release`，Pages 与 npm 核对精确提交、运行次数和制品摘要后复用构建结果。制品过期时，可在 `main` 手动运行 Pages，或在原标签手动运行 npm 工作流，选中 `rebuild`。两者都要求该提交已有成功的主线验收记录，重新完成全套检查后才能发布。

维护者准备 `release/X.Y.Z` 分支，更新[变更记录](CHANGELOG.md)，安装全部测试浏览器后运行 `bun run check:release`。版本 PR 合入受保护的 `main` 且 CI 通过后，仓库所有者使用 `vX.Y.Z` 和完整合并提交号启动[建标工作流](.github/workflows/tag-main.yml)。工作流核对版本，创建或验证标签并调度 npm 发布。预览站单独部署。
</details>

IQuji Community Web 采用 [MIT 许可](LICENSE)。使用 Kotlin 为 Android 和 iOS 开发应用，可以参考 [IQuji Community Mobile](https://github.com/haydardsx/iquji-community-mobile)。
