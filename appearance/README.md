# @iquji-community/web-theme-appearance

[简体中文](README.zh-CN.md)

Optional CSS appearance presets for `@iquji-community/web-theme`. Import the base theme tokens first, then load both presets once and choose an appearance through the root `data-appearance` attribute.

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

`flat` removes elevation and blur and uses square surfaces. `frosted` adds translucent surfaces, backdrop blur, and softer elevation. The presets use the theme's semantic radius, glass, shadow, and blur tokens. Applications that do not install this package can define their own tokens.

The base theme exposes `data-density="compact"`, `"standard"`, and `"spacious"`. Appearance and density can be changed independently. Reduced-transparency preferences make frosted surfaces opaque.

This package contains CSS only and has no runtime dependencies.
