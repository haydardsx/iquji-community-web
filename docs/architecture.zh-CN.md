# 项目结构

Community Web 的十个 ESM 包各自维护依赖和锁文件，按同一版本号发布。要改一个组件，先找到负责该交互的模块，再决定应用从哪个入口导入它。

## 在哪里改代码

例如，文档页签用方向键切换时应跳过禁用项。普通标签页也需要这条规则。把查找下一项的逻辑放在 `component/src/internal/selection`，让两种页签共用。关闭文档后的焦点恢复由文档页签处理，是否保存草稿由应用决定。

| 层级 | 负责的工作 | 例子 |
| --- | --- | --- |
| L0 设计基础 | 定义视觉样式 | 主题、设计变量、图标、外观和可选动效 |
| L1 交互机制 | 复用交互逻辑，只公开必要的扩展点 | 焦点恢复、浮层管理、选择、分栏尺寸计算 |
| L2 组件 | 提供独立可用的控件 | 表单字段、对话框、导航栏、文档页签 |
| L3 组合模式 | 组合多个控件完成常见任务 | 设置行、表单弹窗、页面标题、数据表格 |
| L4 布局 | 安排页面区域，适应可用空间 | 应用框架、设置布局、分栏、工作台 |

模块可以引用下层，也可以单向复用同层模块。包内直接导入所需实现，避免通过公开入口绕回自身。跨包只能使用 `package.json` 的 `exports` 声明的路径。多个入口显式导出同一份编译模块，确保不同入口的组件能共享 React 上下文。

## 如何选择入口

- 通用组件依赖主题和图标。外观包在 `peerDependencies` 中声明主题包。可选功能单独提供样式入口。
- 编辑器复用组件、主题和图标。`@iquji-community/web-editor/text` 加载 CodeMirror，`@iquji-community/web-editor/rich-text` 加载 Tiptap。根入口提供共享布局。
- 终端挂载后按需加载 xterm。网络请求、查询缓存和多语言各有独立的软件包。
- 工作台负责页面区域。窗口装饰通过 `@iquji-community/web-component/window` 提供插槽和拖动标记，应用负责调用宿主的窗口接口。

## 修改公开 API

1. 组件和类型以 `Iquji` 开头，Hook 以 `useIquji` 开头，常量以 `IQUJI_` 开头。函数以动词开头，如 `createIqujiHttpTransport`。
2. 为受控值提供变更回调，写清非受控模式的默认值。用 `Omit` 处理与原生属性重名的情况。
3. 添加中英文示例，验证控件名称、键盘操作、关闭方式和禁用状态。修复缺陷时补充能复现原问题的测试。
4. 在仓库根目录运行 `bun run check:architecture` 和 `bun run check:api`，检查运行时依赖、类型依赖和公开声明。

审查接口变更时，对照 TypeScript 生成的 `docs/api.json`、资产清单 `docs/assets.json` 和中英文迁移表。资产清单记录了 0.4.2 的每个入口和导出名称在当前版本中的位置。重命名时更新 `scripts/migrations.json`，保留历史快照。

## 离线读取当前版本的指南

在安装了组件包的应用中，用 Node.js 的 ESM 模块执行以下代码。`index.version` 是已安装的版本号，`guide` 是该版本的使用指南。其他指南也按 `design.json` 所在的位置解析相对路径。

```js
import { readFile } from "node:fs/promises";

const url = import.meta.resolve("@iquji-community/web-component/design.json");
const index = JSON.parse(await readFile(new URL(url), "utf8"));
const guide = await readFile(new URL(index.guidelines, url), "utf8");
```
