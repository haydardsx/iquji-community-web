# 可选设计工具

先从已安装软件包的 `design.json` 找到当前版本的使用指南。明确用户要完成的任务，选好页面模式，再决定是否需要额外的设计建议。只用浏览器和项目自带的检查工具就能完成验收。

## 按任务选择工具

| 任务 | 可选工具 | 可以问的问题 |
| --- | --- | --- |
| 规划新页面 | [Taste](https://github.com/Leonxlnx/taste-skill) | 文档标题、筛选条件和主要操作怎样排列更便于阅读？ |
| 审查现有页面 | [Impeccable](https://github.com/pbakaus/impeccable) 的 `critique` | 用户能否看出当前选中的文档和下一步操作？ |
| 检查可访问性和适配 | `audit` | 窄屏下能否通过键盘打开收起的分栏？ |
| 调整排版细节 | `polish` | 中英文标题换行后，工具栏和正文是否仍然对齐？ |

判断建议是否适用时，先核对强制的无障碍和 API 要求，再依次考虑应用需求、品牌规范和 Community Web 默认设计。修改后在浏览器里重走原来的操作步骤，检查窄屏、键盘焦点和明暗主题。

## 按需安装到用户环境

构建和 CI 都不依赖这些工具。以下两条命令会修改用户环境，按需选择其中一条。执行前核对所选工具的版本、运行要求和安装范围。建议使用 Node.js 24，浏览器检查可用 Chromium。

```sh
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend -g --agent codex
npx impeccable@4.13.16 install --providers=codex --scope=global --no-hooks
```

安装后，在用户级技能列表中确认能找到 `design-taste-frontend` 或 `impeccable`。将第三方文件、本机路径和自动钩子留在仓库外。

## 更新或移除

- 用 [Skills CLI](https://github.com/vercel-labs/skills) 的 `list` 查看已安装的技能，按需用 `update` 或 `remove` 管理 Taste。
- 使用 Impeccable 的 `check` 或 `update` 前，先核对 [CLI 契约](https://github.com/pbakaus/impeccable/blob/main/docs/CLI-CONTRACT.md)。移除时仅清理本次安装的技能及其独立资源，保留其他配置。
