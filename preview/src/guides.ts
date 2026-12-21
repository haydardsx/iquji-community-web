export const guides = [
  ["consumer", "Designing pages", "使用组件设计页面"],
  ["tokens", "CSS variables", "全部样式变量"],
  ["patterns", "Page examples", "页面示例"],
  ["workbench", "Workbench and windows", "工作台与窗口"],
  ["architecture", "Project structure", "项目结构"],
  ["quality", "Testing and contributing", "测试与贡献"],
  ["migration", "Upgrade to 1.1.1", "升级到 1.1.1"],
] as const;

export function consumerGuide(source: string, zh: boolean) {
  const parts = source.split("<!-- zh-CN -->");
  const guide = parts[zh ? 1 : 0]?.trim();
  if (parts.length !== 2 || !guide?.startsWith("# "))
    throw new Error("Expected English and Chinese sections in UI.md");
  return guide;
}
