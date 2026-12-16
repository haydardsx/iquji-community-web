# @iquji-community/web-theme-appearance

[English](README.md)

为 `@iquji-community/web-theme` 提供可选 CSS 外观预设。先引入基础主题令牌，再加载两个预设一次，通过根元素的 `data-appearance` 属性选择外观。

```sh
npm install @iquji-community/web-theme @iquji-community/web-theme-appearance
```

```ts
import "@iquji-community/web-theme/tokens.css";
import "@iquji-community/web-theme-appearance/flat.css";
import "@iquji-community/web-theme-appearance/frosted.css";

document.documentElement.dataset.appearance = "frosted";
document.documentElement.dataset.density = "spacious";
```

`flat` 会移除阴影和模糊，并采用直角表面。`frosted` 会启用半透明表面、背景模糊和更柔和的层次。两个预设通过主题包的语义圆角、玻璃表面、阴影和模糊令牌生效。未安装此扩展的应用可以自行定义 tokens。

基础主题通过 `data-density="compact"`、`"standard"` 和 `"spacious"` 切换密度。外观和密度可以独立调整。系统偏好降低透明度时，磨砂表面会改用不透明底色。

本包只包含 CSS，没有运行时依赖。
