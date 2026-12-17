# @iquji-community/web-motion

[English](README.md)

提供动画预设和 React 动效上下文，支持系统的减少动态效果偏好。

```sh
npm install react@19.2.4 react-dom@19.2.4 framer-motion@12.34.0 csstype@3.2.3 @iquji-community/web-motion
```

动效包声明了 `framer-motion@12.34.0` 和 `csstype@3.2.3` 两个对等依赖。使用 `csstype@3.2.4` 时，React 和 Framer Motion 对 SVG 的 `pathLength` 类型定义存在冲突。需要手动安装对等依赖时，使用上方版本并确认 React 解析到同一份 CSS 类型。

```tsx
import { IqujiMotionProvider } from "@iquji-community/web-motion";
import type { ReactNode } from "react";

export function Motion({ children }: { children: ReactNode }) {
  return <IqujiMotionProvider>{children}</IqujiMotionProvider>;
}
```
