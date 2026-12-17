# @iquji-community/web-motion

[简体中文](README.zh-CN.md)

Animation presets and a React provider that respects reduced motion preferences.

```sh
npm install react@19.2.4 react-dom@19.2.4 framer-motion@12.34.0 csstype@3.2.3 @iquji-community/web-motion
```

The package declares `framer-motion@12.34.0` and `csstype@3.2.3` as peers. With `csstype@3.2.4`, React and Framer Motion disagree on the SVG `pathLength` type. If your package manager requires explicit peers, install the versions shown above and check that React resolves the same CSS types.

```tsx
import { IqujiMotionProvider } from "@iquji-community/web-motion";
import type { ReactNode } from "react";

export function Motion({ children }: { children: ReactNode }) {
  return <IqujiMotionProvider>{children}</IqujiMotionProvider>;
}
```
