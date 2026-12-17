# @iquji-community/web-i18n

[English](README.md)

支持中英文切换、词典和文本插值。

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-i18n
```

```ts
import { createIqujiTranslator } from "@iquji-community/web-i18n";

const translate = createIqujiTranslator({ greeting: "{name}，你好！" });
translate("greeting", { name: "世界" });
```

`IqujiLocaleProvider` 从 `catalogs` 推导可用语言。使用 `initialLocale` 指定服务端首帧语言，使用 `fallbackLocale` 指定缺失文案的回退语言，默认回退至首个词典。无初始语言时，浏览器探测在挂载后执行，可用 `detectBrowser` 覆盖。提供 `storageKey` 时才保存偏好。仅在根级启用 `syncDocumentLanguage`。使用其他语言时，可通过 `useIqujiLocale` 的第二个类型参数传入语言联合类型。
