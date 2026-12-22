# 测试与贡献

修复问题时，先写一个能复现原行为的测试。比如收起工作台的辅助区后，检查焦点是否回到了对应的展开按钮。修复后，用同样的步骤再试一次。

## 首次运行

准备 Node.js 24、npm、Bun 1.3.14、Git 和 Python 3.10 或更高版本。在仓库根目录执行以下命令。Linux 上如需安装浏览器的系统依赖，可在 `playwright install` 后加 `--with-deps`。

```sh
bun install --frozen-lockfile
bunx --no-install playwright install chromium firefox webkit
bun run check
```

`bun run check` 根据各包的锁文件安装依赖，运行工程脚本测试、类型检查和单元测试，构建软件包和双语文档，检查依赖方向、公开接口、源码和站点中的隐私问题，最后验证独立应用能否安装和使用这些包。这一步需要 Chromium。

## 资源存放位置

模块使用的资源和测试夹具随模块维护。指南放在 `docs/`，交互示例放在 `preview/src/previews/`，浏览器测试和截图基线放在 `qa/`，构建工具放在 `scripts/`。`bun run preflight` 和 CI 都会拦截仓库根目录 `resources/` 下的文件。

## 按改动选择检查

| 改动 | 在仓库根目录执行 | 核对内容 |
| --- | --- | --- |
| 暂存文件 | `bun run preflight` | 在隔离快照中核对分支、公开内容和空白符 |
| 模块移动或拆分 | `bun run check:architecture` | 循环依赖、跨层引用和非公开导入 |
| 导出或类型 | `bun run check:api` | 公开声明与快照、迁移表是否一致 |
| 主题和样式变量 | `bun run check:tokens` | 样式变量是否有定义，生成的样式和文档是否与源码一致 |
| 源码和示例 | `bun run check:privacy` | 当前工作树中是否含私有信息 |
| 软件包构建 | `bun run test:consumer` | 在独立目录安装十个包，验证类型、打包、服务端渲染和客户端水合 |
| 交互和布局 | `bun run test:browser` | 在 Chromium、Firefox 和 WebKit 中操作页面 |
| 主题风格 | `bun run test:matrix` | 逐个检查每个组件示例的 16 种风格、明暗模式和两种视口宽度 |
| 无障碍 | `bun run test:a11y` | 在 Chromium 中用 axe 扫描示例 |
| 视觉变化 | `bun run test:visual` | 用 Docker 中固定版本的 Linux Chromium 对比截图 |

独立应用使用构建好的 npm 压缩包，还会检查编辑器是否引入无关引擎，以及只使用基础控件时能否省去表格依赖。浏览器和截图测试读取 `preview/doc_build`。修改代码后请重新构建相关包和文档，避免测到旧页面。

## 人工检查界面

1. **完成一次任务。** 用键盘提交和重置表单，尝试输入法、校验失败和重试。确认禁用项会被跳过，关闭弹窗后焦点回到有效控件，刷新时旧结果仍可读。
2. **改变显示条件。** 在明暗主题中打开局部浮层，检查文字和边界的对比度。换成长标题，缩窄窗口，再把工作台嵌入 360px 高的区域。确认操作按钮始终可达，滚动只发生在预期区域。
3. **审查截图差异。** 在 `.cache/qa-visual/results` 对照预期图、实际图和差异图，检查阅读顺序、主次操作和焦点。记录每项接受的变化及原因，只更新已审查的场景。比如确认移动端布局变化后，执行 `node qa/visual.mjs --update mobile`，再运行完整截图比对。

## 提交改动

从自己的 Fork 向 `main` 发起 PR。说明复现步骤、改动、测试结果和仍有限制的场景。界面变化请附上已检查内容和元数据的截图。外部贡献使用只读 CI，维护者负责审查和合入。仓外隐私规则只用于受信环境。

## 维护者发布前检查

准备好三种浏览器和 Docker，执行 `bun run check:release`。该命令只做验证，不会发布。核对更新记录、迁移指南、许可证、依赖变化和包内文件。维护者确认受保护分支和版本标签后，通过 npm OIDC 发布，再核对注册表中的制品完整性。
