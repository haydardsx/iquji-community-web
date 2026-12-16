# Iquji Community Web

[English](README.md)

Iquji Community Web 是面向管理后台和开发者工具的 React 与 TypeScript UI 组件库。各 npm 包可按需安装，涵盖数据表格、表单、富文本与代码编辑器和交互终端。

```sh
npm install @iquji-community/web-component @iquji-community/web-theme
```

阅读[中文组件文档并试用交互示例](https://community-web.iquji.com/zh/)。

| 包 | 用途 |
| --- | --- |
| [`@iquji-community/web-component`](component/README.zh-CN.md) | 用于表单、表格、对话框、导航和日志的 React 组件。 |
| [`@iquji-community/web-terminal`](terminal/README.zh-CN.md) | 支持注入字节流连接的 React 交互式终端。 |
| [`@iquji-community/web-editor`](editor/README.zh-CN.md) | 适用于 React 的富文本和代码编辑器。代码编辑器支持 Markdown、JSON、YAML、TOML、Shell 和纯文本。 |
| [`@iquji-community/web-theme`](theme/README.zh-CN.md) | 提供 CSS 主题变量和 React 主题上下文，支持浅色、深色和跟随系统。 |
| [`@iquji-community/web-theme-appearance`](appearance/README.zh-CN.md) | 可选平面和磨砂外观，可独立搭配三档密度。 |
| [`@iquji-community/web-icons`](icons/README.zh-CN.md) | React 图标。装饰图标可设置 decorative，表达含义的图标可设置无障碍标签。 |
| [`@iquji-community/web-motion`](motion/README.zh-CN.md) | 提供动画预设和 React 动效上下文，支持系统的减少动态效果偏好。 |
| [`@iquji-community/web-i18n`](i18n/README.zh-CN.md) | 支持中英文切换、词典和文本插值。 |
| [`@iquji-community/web-network`](network/README.zh-CN.md) | 提供 HTTP 请求和带类型的 JSON 响应，支持超时、取消和注入 fetch，并提供同源 WebSocket 终端通道。 |
| [`@iquji-community/web-query`](query/README.zh-CN.md) | 提供 TanStack Query 客户端和 React 上下文，可配置重试行为。 |

在仓库根目录使用 Bun 1.3.14、Node.js 24 和 npm 构建所有包、运行测试并检查制品。

```sh
bun run check
```

## 提交改动

产品改动从目标 `release/X.Y.Z` 创建用途分支，例如 `feat/interactive-terminal`。先向版本分支提交 PR，发版时再向 `main` 提交版本 PR。文档、测试、CI 和预览站维护可通过 PR 直接合入 `main`，前提是产品代码、依赖和版本均未改变。提交和 PR 标题使用 `类型(scope): 具体改动`，例如 `fix(component): keep terminal focus after resizing`。

每次克隆后运行以下命令启用 Git 钩子。提交时会针对暂存文件运行包和预览检查，并检查分支名及提交标题。省略 `--install` 可单独检查暂存内容。两次 PR 均须通过本仓 CI。

```sh
python3 scripts/check_staged.py --install
```

## 发行

在 [CHANGELOG.md](CHANGELOG.md) 记录本次发行说明。对应版本 PR 合入且 CI 通过后，仓库所有者从受保护的 `main` 启动 **Create Community Web release tag**，填写 `vX.Y.Z` 标签和完整合并提交号。工作流核对包版本、创建或验证标签，再调度 npm 发布。预览站独立随 `main` 部署。[建标工作流](.github/workflows/tag-main.yml)

使用已登录的 GitHub CLI 执行 `node scripts/tag-main.mjs vX.Y.Z <提交号>` 可进行只读预检。

本项目以 [MIT 许可证](LICENSE)发布。
