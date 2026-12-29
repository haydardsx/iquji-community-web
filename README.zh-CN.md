# Iquji Community Web

[English](README.md) · [中文文档与交互示例](https://community-web.iquji.com/zh/) · [升级指南](docs/migration.zh-CN.md)

Community Web 是面向 Web 与桌面界面的开源 React 和 TypeScript 组件库。可以从表单或列表开始，组合页面模式，也可以搭建能调整分栏宽度的文档工作台。桌面宿主可以接入自己的窗口控件。

## 快速开始

所有 Community Web 包使用相同版本。1.1.1 示例采用 React 和 React DOM 19.2.4，构建环境需支持 ESM 和 CSS 导入。

```sh
npm install @iquji-community/web-component@1.1.1 @iquji-community/web-theme@1.1.1
```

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

需要完整组件样式时，将 `core.css` 替换为 `styles.css`。[使用指南](UI.md#组件使用规范)介绍了默认品牌色 `#8c1c21`、主题定制和无障碍状态。选择布局时可参考[页面模式](docs/patterns.zh-CN.md)和[工作台指南](docs/workbench.zh-CN.md)。每个包都提供 `./design.json`，可在本地读取已安装版本、公开接口和随包分发的指南路径。

## 包与用途

| 包 | 用途 |
| --- | --- |
| [`@iquji-community/web-component`](component/README.zh-CN.md) | 表单、操作和浮层。通过 `/patterns`、`/layouts`、`/workbench`、`/window`、`/log-viewer` 和 `/data-table` 按需引入组合与专业能力。使用 DataTable 时需安装 `@tanstack/react-table@8.21.3`。 |
| [`@iquji-community/web-theme`](theme/README.zh-CN.md) | 设计变量、局部主题、系统偏好及密度。 |
| [`@iquji-community/web-theme-appearance`](appearance/README.zh-CN.md) | 可选的平面和磨砂外观。 |
| [`@iquji-community/web-icons`](icons/README.zh-CN.md) | 装饰图标和带无障碍标签的语义图标。 |
| [`@iquji-community/web-motion`](motion/README.zh-CN.md) | 动效预设和减少动态效果偏好。 |
| [`@iquji-community/web-editor`](editor/README.zh-CN.md) | 共享编辑区布局，`/text` 提供 CodeMirror，`/rich-text` 提供 Tiptap。 |
| [`@iquji-community/web-terminal`](terminal/README.zh-CN.md) | 字节流终端及 `/transport` 下可选的同源 WebSocket 适配器。 |
| [`@iquji-community/web-network`](network/README.zh-CN.md) | HTTP 与 JSON 请求、超时、取消和 `/test-support` 测试工具。 |
| [`@iquji-community/web-query`](query/README.zh-CN.md) | TanStack Query 客户端、Provider 和可配置的重试策略。 |
| [`@iquji-community/web-i18n`](i18n/README.zh-CN.md) | 根据词典解析语言，提供消息回退与插值。 |

## 参与贡献

欢迎在自己的 Fork 中从 `main` 创建分支，使用 GitHub noreply 邮箱提交改动，并向上游 `main` 发起 PR。CI 以只读权限运行，维护者负责审查和合入。分支命名、提交标题、可选 Git 钩子及界面验收见[贡献指南](CONTRIBUTING.md)。

使用 Bun 1.3.14、Node.js 24、npm、Git 和 Python 3.10 或更高版本。在仓库根目录执行下列命令，构建所有包及文档、运行测试，并在临时消费者工程中验证打包制品。

```sh
bun install --frozen-lockfile
bunx --no-install playwright install --with-deps chromium
bun run check
```

完整发布检查还需要 Firefox、WebKit 和 Docker。浏览器交互、无障碍扫描与截图基准见[浏览器与视觉检查](qa/README.zh-CN.md)。

## 发布

PR 与合并队列通过 `bun run check:quick` 检查受影响的包及其本地依赖。源码检查保留依赖架构验证，所有公开包均已构建时再核对完整 API 快照。纯文档和工作流改动运行策略测试。受保护的 `main` 每次推送均执行 `bun run check:release`，Pages 与 npm 核对精确提交、运行次数和制品摘要后复用构建结果。制品过期时，可在 `main` 手动运行 Pages，或在原标签手动运行 npm 工作流，选中 `rebuild`。两者都要求该提交已有成功的主线验收记录，重新完成全套检查后才能发布。

维护者准备 `release/X.Y.Z` 分支，更新[变更记录](CHANGELOG.md)，安装全部测试浏览器后运行 `bun run check:release`。版本 PR 合入受保护的 `main` 且 CI 通过后，仓库所有者使用 `vX.Y.Z` 和完整合并提交号启动[建标工作流](.github/workflows/tag-main.yml)。工作流核对版本，创建或验证标签并调度 npm 发布。预览站单独部署。

本项目采用 [MIT 许可证](LICENSE)。
