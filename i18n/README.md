# @iquji-community/web-i18n

[简体中文](README.zh-CN.md)

English and Chinese locale selection, message dictionaries and string interpolation.

```sh
npm install react@19.2.4 react-dom@19.2.4 @iquji-community/web-i18n
```

```ts
import { createIqujiTranslator } from "@iquji-community/web-i18n";

const translate = createIqujiTranslator({ greeting: "Hello, {name}!" });
translate("greeting", { name: "World" });
```

`IqujiLocaleProvider` derives supported locales from `catalogs`. Use `initialLocale` for server rendering and `fallbackLocale` for missing messages. The first catalog is the default fallback. Browser detection runs after mounting unless an initial locale is supplied. Override with `detectBrowser`. Supply `storageKey` to persist choices. Enable `syncDocumentLanguage` only on a root provider. Pass a custom language union as the second generic of `useIqujiLocale` for other languages.
