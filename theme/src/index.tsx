import {
  createContext,
  type ReactNode,
  type ComponentPropsWithRef,
  type ScriptHTMLAttributes,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useRef,
  useSyncExternalStore,
} from "react";

export const IQUJI_THEME_MODES = ["light", "dark", "system"] as const;

export type IqujiThemeMode = (typeof IQUJI_THEME_MODES)[number];
export type IqujiResolvedTheme = Exclude<IqujiThemeMode, "system">;
export type IqujiDensity = "standard" | "compact" | "spacious";

export function parseIqujiDensity(value: unknown): IqujiDensity | undefined {
  return value === "standard" || value === "compact" || value === "spacious"
    ? value
    : undefined;
}

export function parseIqujiThemeMode(
  value: unknown,
): IqujiThemeMode | undefined {
  return IQUJI_THEME_MODES.find((mode) => mode === value);
}

export function resolveIqujiThemeMode(
  mode: IqujiThemeMode,
  prefersDark: boolean,
): IqujiResolvedTheme {
  return mode === "system" ? (prefersDark ? "dark" : "light") : mode;
}

export type IqujiThemePrepaintOptions = {
  storageKey?: string;
  densityStorageKey?: string;
  defaultMode?: IqujiThemeMode;
  density?: IqujiDensity;
};

function serializeInlineScriptValue(value: string): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

export function createIqujiThemePrepaintScript({
  storageKey,
  densityStorageKey,
  defaultMode = "system",
  density = "standard",
}: IqujiThemePrepaintOptions): string {
  if (!storageKey && !densityStorageKey)
    return `(()=>{const e=document.documentElement,m=${serializeInlineScriptValue(defaultMode)},r=m==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;e.dataset.theme=r;e.dataset.density=${serializeInlineScriptValue(density)};e.style.colorScheme=r})()`;
  const serializedKey = storageKey
    ? serializeInlineScriptValue(storageKey)
    : "null";
  const serializedDensityKey = densityStorageKey
    ? serializeInlineScriptValue(densityStorageKey)
    : "null";
  const serializedDefault = serializeInlineScriptValue(defaultMode);
  const serializedDensity = serializeInlineScriptValue(density);

  return `(()=>{const e=document.documentElement,d=${serializedDefault},dd=${serializedDensity},a=()=>{const r=d==="system"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":d==="system"?"light":d;e.dataset.theme=r;e.dataset.density=dd;e.style.colorScheme=r};try{const s=${storageKey ? `localStorage.getItem(${serializedKey})` : "null"},q=${densityStorageKey ? `localStorage.getItem(${serializedDensityKey})` : "null"},m=s==="light"||s==="dark"||s==="system"?s:d,n=q==="compact"||q==="standard"||q==="spacious"?q:dd,r=m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":m==="system"?"light":m;e.dataset.theme=r;e.dataset.density=n;e.style.colorScheme=r}catch{a()}})();`;
}

export type IqujiThemePrepaintScriptProps = IqujiThemePrepaintOptions &
  Pick<ScriptHTMLAttributes<HTMLScriptElement>, "nonce">;

export function IqujiThemePrepaintScript({
  nonce,
  ...options
}: IqujiThemePrepaintScriptProps) {
  return (
    <script
      // 该脚本必须在样式和 React hydration 前同步执行，避免系统深色模式首帧闪白。
      // biome-ignore lint/security/noDangerouslySetInnerHtml: 内容由固定模板和 JSON.stringify 后的配置生成，不接收可执行片段。
      dangerouslySetInnerHTML={{
        __html: createIqujiThemePrepaintScript(options),
      }}
      nonce={nonce}
    />
  );
}

export type IqujiAppearance = "flat" | "frosted";

export type IqujiThemeContextValue = {
  mode: IqujiThemeMode;
  resolvedTheme: IqujiResolvedTheme;
  density: IqujiDensity;
  appearance: IqujiAppearance | undefined;
  setMode: (mode: IqujiThemeMode) => void;
  setDensity: (density: IqujiDensity) => void;
  setAppearance: (appearance: IqujiAppearance | undefined) => void;
};

const ThemeContext = createContext<IqujiThemeContextValue | undefined>(
  undefined,
);

export type IqujiThemeProviderProps = IqujiThemePrepaintOptions & {
  children: ReactNode;
  appearance?: IqujiAppearance;
};

function readStorage(key?: string) {
  if (!key || typeof window === "undefined") return;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return;
  }
}

function writeStorage(key: string | undefined, value: string) {
  if (!key) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Keep the preference in memory if browser storage is unavailable.
  }
}

function usePreference<T>(initial: T, stored: () => T | undefined) {
  const [value, setValue] = useState(() => stored() ?? initial);
  const previous = useRef(initial);
  useEffect(() => {
    if (previous.current === initial) return;
    previous.current = initial;
    setValue(initial);
  }, [initial]);
  return [value, setValue] as const;
}

// Keep the hydration snapshot identical to the server, then read browser preferences.
const subscribeHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

function usePreferences({
  defaultMode = "system",
  density: initialDensity = "standard",
  appearance: initialAppearance,
  storageKey,
  densityStorageKey,
}: IqujiThemePrepaintOptions & { appearance?: IqujiAppearance }) {
  const hydrated = useSyncExternalStore(
    subscribeHydration,
    clientSnapshot,
    serverSnapshot,
  );
  const [preferredMode, updateMode] = usePreference(defaultMode, () =>
    parseIqujiThemeMode(readStorage(storageKey)),
  );
  const [preferredDensity, updateDensity] = usePreference(initialDensity, () =>
    parseIqujiDensity(readStorage(densityStorageKey)),
  );
  const mode = hydrated ? preferredMode : defaultMode;
  const density = hydrated ? preferredDensity : initialDensity;
  const [appearance, setAppearance] = usePreference(
    initialAppearance,
    () => undefined,
  );
  const [prefersDark, setPrefersDark] = useState(
    () =>
      typeof window !== "undefined" &&
      !!window.matchMedia?.("(prefers-color-scheme: dark)").matches,
  );
  useEffect(() => {
    if (mode !== "system" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setPrefersDark(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, [mode]);
  const setMode = useCallback(
    (next: IqujiThemeMode) => {
      updateMode(next);
      writeStorage(storageKey, next);
    },
    [storageKey, updateMode],
  );
  const setDensity = useCallback(
    (next: IqujiDensity) => {
      updateDensity(next);
      writeStorage(densityStorageKey, next);
    },
    [densityStorageKey, updateDensity],
  );
  const resolvedTheme = resolveIqujiThemeMode(mode, hydrated && prefersDark);
  const value = useMemo<IqujiThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      density,
      appearance,
      setMode,
      setDensity,
      setAppearance,
    }),
    [
      mode,
      resolvedTheme,
      density,
      appearance,
      setMode,
      setDensity,
      setAppearance,
    ],
  );
  return { value, hydrated };
}

export function IqujiThemeProvider({
  children,
  ...options
}: IqujiThemeProviderProps) {
  const { value, hydrated } = usePreferences(options);
  const { resolvedTheme, density, appearance } = value;
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const previous = {
      theme: root.dataset.theme,
      density: root.dataset.density,
      appearance: root.dataset.appearance,
    };
    const scheme = root.style.colorScheme;
    root.dataset.theme = resolvedTheme;
    root.dataset.density = density;
    if (appearance) root.dataset.appearance = appearance;
    root.style.colorScheme = resolvedTheme;
    return () => {
      for (const [key, saved] of Object.entries(previous)) {
        if (saved === undefined) delete root.dataset[key];
        else root.dataset[key] = saved;
      }
      root.style.colorScheme = scheme;
    };
  }, [hydrated, resolvedTheme, density, appearance]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export type IqujiThemeScopeProps = Omit<
  IqujiThemeProviderProps,
  "storageKey" | "densityStorageKey"
> &
  ComponentPropsWithRef<"div">;

/** Local preferences are isolated from the document and from sibling scopes. */
export function IqujiThemeScope({
  children,
  defaultMode = "system",
  density = "standard",
  appearance,
  ...props
}: IqujiThemeScopeProps) {
  const { value } = usePreferences({
    defaultMode,
    density,
    ...(appearance && { appearance }),
  });
  return (
    <ThemeContext.Provider value={value}>
      <div
        {...props}
        data-iquji-theme-scope=""
        data-theme={value.resolvedTheme}
        data-density={value.density}
        data-appearance={value.appearance}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useIqujiTheme(): IqujiThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context)
    throw new Error(
      "useIqujiTheme requires IqujiThemeProvider or IqujiThemeScope",
    );
  return context;
}
