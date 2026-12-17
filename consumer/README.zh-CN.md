# 正式制品验证应用

[English](README.md)

阅读室使用公开入口、本地样式和虚构记录。服务端与 Chromium 使用相同的 React 组件树。可以切换品牌与平面外观、更改主题或语言。按需加载文本、富文本、表格与终端。终端只在内存中回显。

构建各包后，在根目录运行 `bun run test:consumer`。如缺少测试浏览器，执行 `bunx playwright install chromium`。根级 `bun run check` 已包含构建与消费验证。

脚本使用 publint 检查十个包，打包后在仓库外的临时目录通过 npm 安装。需要可用的公共注册表或依赖缓存。最小工程不安装可选表格依赖。完整工程验证归档完整性、设计指南、严格类型、依赖边界、gzip 体积、服务端渲染和浏览器交互。浏览器从内存读取生成的应用。

动效包声明了兼容的 csstype 版本。验证工程按照各包的 peerDependencies 安装依赖，开启严格类型和依赖声明检查。体积统计排除 React 和 React DOM。调整 scripts/consumer.mjs 的上限前先检查输出模块并说明体积变化。
