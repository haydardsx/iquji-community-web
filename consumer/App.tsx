import { IqujiButton } from "@iquji-community/web-component";
import { IqujiPageHeader } from "@iquji-community/web-component/patterns";
import { IqujiWindowTitleBar } from "@iquji-community/web-component/window";
import { IqujiWorkbench } from "@iquji-community/web-component/workbench";
import { IqujiLocaleProvider, useIqujiLocale } from "@iquji-community/web-i18n";
import { IqujiIcon } from "@iquji-community/web-icons";
import { IqujiMotionProvider } from "@iquji-community/web-motion";
import { createIqujiJsonTransport } from "@iquji-community/web-network";
import {
  IqujiQueryProvider,
  type IqujiQueryProviderProps,
} from "@iquji-community/web-query";
import { IqujiThemeScope, useIqujiTheme } from "@iquji-community/web-theme";
import { useQuery } from "@tanstack/react-query";
import { lazy, Suspense, useState } from "react";

const tools = {
  Text: lazy(() => import("./Text")),
  Rich: lazy(() => import("./Rich")),
  Terminal: lazy(() => import("./Terminal")),
  Records: lazy(() => import("./Records")),
};
const catalog = {
  "en-US": {
    welcome: "Reading room",
    open: "Load collection",
    description: "Browse the collection or choose a tool to edit a record.",
  },
  "zh-CN": {
    welcome: "阅览室",
    open: "加载馆藏",
    description: "浏览馆藏，或选择工具编辑书目。",
  },
};
const request = createIqujiJsonTransport({
  baseUrl: "https://example.invalid",
  fetchImplementation: async () =>
    Response.json({ title: "Botanical studies" }),
});

function Room({ onBrandChange }: { onBrandChange: () => void }) {
  const { translate, locale, setLocale } = useIqujiLocale();
  const { resolvedTheme, setMode } = useIqujiTheme();
  const [tool, setTool] = useState<keyof typeof tools>();
  const Tool = tool && tools[tool];
  const collection = useQuery({
    queryKey: ["collection"],
    queryFn: () => request<{ title: string }>("/collection"),
    enabled: false,
  });
  return (
    <IqujiWorkbench
      heightMode="viewport"
      labels={{ primary: "Shelf", secondary: "Tool" }}
      titleBar={<IqujiWindowTitleBar>Library</IqujiWindowTitleBar>}
      toolbar={
        <>
          <IqujiButton
            variant="ghost"
            onClick={() => setLocale(locale === "en-US" ? "zh-CN" : "en-US")}
          >
            Language
          </IqujiButton>
          <IqujiButton
            variant="ghost"
            onClick={() =>
              setMode(resolvedTheme === "light" ? "dark" : "light")
            }
          >
            Theme
          </IqujiButton>
          <IqujiButton variant="ghost" onClick={onBrandChange}>
            Brand
          </IqujiButton>
        </>
      }
      primary={
        <section className="library-content">
          <IqujiPageHeader
            title={translate("welcome")}
            description={translate("description")}
          />
          <IqujiButton
            variant="primary"
            iconStart={<IqujiIcon name="book-open" />}
            onClick={() => void collection.refetch()}
          >
            {translate("open")}
          </IqujiButton>
          {collection.data && <p>{collection.data.title}</p>}
          <div className="library-tools">
            {(Object.keys(tools) as (keyof typeof tools)[]).map((name) => (
              <IqujiButton
                key={name}
                variant="secondary"
                aria-pressed={tool === name}
                onClick={() => setTool(name)}
              >
                {name}
              </IqujiButton>
            ))}
          </div>
        </section>
      }
      secondary={{
        kind: "content",
        content: (
          <Suspense fallback="Loading…">
            {Tool ? <Tool /> : "Choose a tool"}
          </Suspense>
        ),
      }}
    />
  );
}

export function App({ client }: Pick<IqujiQueryProviderProps, "client">) {
  const [branded, setBranded] = useState(false);
  return (
    <IqujiThemeScope
      defaultMode="system"
      appearance={branded ? "flat" : undefined}
      className="library"
      data-brand={branded ? "forest" : undefined}
    >
      <IqujiLocaleProvider
        catalogs={catalog}
        initialLocale="en-US"
        detectBrowser={false}
      >
        <IqujiQueryProvider client={client}>
          <IqujiMotionProvider>
            <Room onBrandChange={() => setBranded((current) => !current)} />
          </IqujiMotionProvider>
        </IqujiQueryProvider>
      </IqujiLocaleProvider>
    </IqujiThemeScope>
  );
}
