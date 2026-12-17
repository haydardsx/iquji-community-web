import {
  createContext,
  createElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export const IQUJI_LOCALES = ["zh-CN", "en-US"] as const;
export type IqujiLocale = (typeof IQUJI_LOCALES)[number];

export type IqujiMessageCatalog<MessageKey extends string = string> = Readonly<
  Record<MessageKey, string>
>;
export type IqujiMessageValues = Readonly<Record<string, string | number>>;

export function parseIqujiLocale(value: unknown): IqujiLocale | undefined;
export function parseIqujiLocale<Language extends string>(
  value: unknown,
  supported: readonly Language[],
): Language | undefined;
export function parseIqujiLocale(
  value: unknown,
  supported: readonly string[] = IQUJI_LOCALES,
): string | undefined {
  if (typeof value !== "string") return undefined;
  let tag: string;
  try {
    tag = new Intl.Locale(value).baseName.toLowerCase();
  } catch {
    return undefined;
  }
  // Prefer an exact match, then compare whole subtags from specific to general.
  while (tag) {
    const exact = supported.find((locale) => locale.toLowerCase() === tag);
    if (exact) return exact;
    const related = supported.find((locale) =>
      locale.toLowerCase().startsWith(`${tag}-`),
    );
    if (related) return related;
    const last = tag.lastIndexOf("-");
    if (last < 0) break;
    tag = tag.slice(0, last);
  }
  return undefined;
}

export function createIqujiTranslator<MessageKey extends string>(
  catalog: Partial<IqujiMessageCatalog<MessageKey>>,
) {
  return (key: MessageKey, values: IqujiMessageValues = {}) => {
    const message = Object.hasOwn(catalog, key) ? (catalog[key] ?? key) : key;
    return message.replace(/\{([^{}]+)\}/gu, (placeholder, name: string) =>
      Object.hasOwn(values, name) ? String(values[name]) : placeholder,
    );
  };
}

export type IqujiLocaleContextValue<
  MessageKey extends string = string,
  Language extends string = IqujiLocale,
> = {
  locale: Language;
  setLocale: (locale: Language) => void;
  translate: (key: MessageKey, values?: IqujiMessageValues) => string;
};

const LocaleContext = createContext<
  IqujiLocaleContextValue<string, string> | undefined
>(undefined);

function preferredLocale(
  supported: readonly string[],
  storageKey: string | undefined,
  detectBrowser: boolean,
) {
  if (storageKey) {
    try {
      const stored = parseIqujiLocale(
        window.localStorage.getItem(storageKey),
        supported,
      );
      if (stored) return stored;
    } catch {
      // A blocked store should not interrupt locale detection.
    }
  }
  if (detectBrowser && typeof navigator !== "undefined") {
    for (const language of [
      ...(navigator.languages ?? []),
      navigator.language,
    ]) {
      const locale = parseIqujiLocale(language, supported);
      if (locale) return locale;
    }
  }
  return undefined;
}

export type IqujiLocaleProviderProps<
  MessageKey extends string = string,
  Language extends string = IqujiLocale,
> = {
  children: ReactNode;
  catalogs: Readonly<
    Record<Language, Partial<IqujiMessageCatalog<MessageKey>>>
  >;
  storageKey?: string;
  initialLocale?: NoInfer<Language>;
  fallbackLocale?: NoInfer<Language>;
  detectBrowser?: boolean;
  syncDocumentLanguage?: boolean;
};

export function IqujiLocaleProvider<
  MessageKey extends string = string,
  Language extends string = IqujiLocale,
>({
  catalogs,
  children,
  storageKey,
  initialLocale,
  fallbackLocale,
  detectBrowser = initialLocale === undefined,
  syncDocumentLanguage = false,
}: IqujiLocaleProviderProps<MessageKey, Language>) {
  const supported = Object.keys(catalogs) as Language[];
  const fallback =
    fallbackLocale && supported.includes(fallbackLocale)
      ? fallbackLocale
      : supported[0];
  if (!fallback)
    throw new Error("IqujiLocaleProvider requires at least one catalog");
  const [selection, setSelection] = useState<string>(initialLocale ?? fallback);
  const locale = supported.find((name) => name === selection) ?? fallback;
  // Changing message data alone must not reset a user's language selection.
  const languages = JSON.stringify(supported);
  useEffect(() => {
    const preferred = preferredLocale(
      JSON.parse(languages),
      storageKey,
      detectBrowser,
    );
    if (preferred) setSelection(preferred);
  }, [languages, storageKey, detectBrowser]);

  useEffect(() => {
    if (!syncDocumentLanguage) return;
    const root = document.documentElement;
    const previous = root.getAttribute("lang");
    root.lang = locale;
    return () => {
      if (previous === null) root.removeAttribute("lang");
      else root.lang = previous;
    };
  }, [locale, syncDocumentLanguage]);

  const setLocale = useCallback(
    (next: string) => {
      if (!Object.hasOwn(catalogs, next)) return;
      setSelection(next);
      try {
        if (storageKey) window.localStorage.setItem(storageKey, next);
      } catch {
        // Local state still works if the browser blocks persistent storage.
      }
    },
    [catalogs, storageKey],
  );

  const value = useMemo<IqujiLocaleContextValue<string, string>>(
    () => ({
      locale,
      setLocale,
      translate: createIqujiTranslator<string>({
        ...catalogs[fallback],
        ...catalogs[locale],
      }),
    }),
    [catalogs, locale, fallback, setLocale],
  );
  return createElement(LocaleContext.Provider, { value }, children);
}

export function useIqujiLocale<
  MessageKey extends string = string,
  Language extends string = IqujiLocale,
>(): IqujiLocaleContextValue<MessageKey, Language> {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useIqujiLocale must be used within IqujiLocaleProvider");
  }
  return context as unknown as IqujiLocaleContextValue<MessageKey, Language>;
}
