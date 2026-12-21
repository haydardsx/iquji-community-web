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

import {
  IQUJI_THEME_PRESETS,
  type IqujiThemePreset,
  parseIqujiThemePreset,
} from "./preset-ids.js";
export { IQUJI_THEME_PRESETS, type IqujiThemePreset, parseIqujiThemePreset };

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
  presetStorageKey?: string;
  preset?: IqujiThemePreset;
  defaultMode?: IqujiThemeMode;
  density?: IqujiDensity;
};

function serializeInlineScriptValue(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll("<", "\\u003c")
    .replaceAll("\u2028", "\\u2028")
    .replaceAll("\u2029", "\\u2029");
}

export function createIqujiThemePrepaintScript({
  storageKey,
  densityStorageKey,
  presetStorageKey,
  defaultMode = "system",
  density = "standard",
  preset = "iquji",
}: IqujiThemePrepaintOptions): string {
  const preferences = serializeInlineScriptValue({
    storageKey,
    densityStorageKey,
    presetStorageKey,
    defaultMode,
    density,
    preset,
  });
  const presets = serializeInlineScriptValue(IQUJI_THEME_PRESETS);
  return `(()=>{
    const e=document.documentElement,p=${preferences};
    const read=(key,options,fallback)=>{
      if(key)try{const value=localStorage.getItem(key);if(options.includes(value))return value}catch{}
      return fallback;
    };
    const m=read(p.storageKey,["light","dark","system"],p.defaultMode);
    e.dataset.theme=m==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):m;
    e.dataset.density=read(p.densityStorageKey,["compact","standard","spacious"],p.density);
    e.dataset.preset=read(p.presetStorageKey,${presets},p.preset);
    e.style.colorScheme=e.dataset.theme;
  })();`;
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
  preset: IqujiThemePreset;
  setPreset: (preset: IqujiThemePreset) => void;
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
  preset: initialPreset = "iquji",
  presetStorageKey,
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
  const [preferredPreset, updatePreset] = usePreference(initialPreset, () =>
    parseIqujiThemePreset(readStorage(presetStorageKey)),
  );
  const preset = hydrated ? preferredPreset : initialPreset;
  const setPreset = useCallback(
    (next: IqujiThemePreset) => {
      updatePreset(next);
      writeStorage(presetStorageKey, next);
    },
    [presetStorageKey, updatePreset],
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
      preset,
      setPreset,
      setMode,
      setDensity,
      setAppearance,
    }),
    [
      mode,
      resolvedTheme,
      density,
      appearance,
      preset,
      setPreset,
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
  const { resolvedTheme, density, appearance, preset } = value;
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const previous = {
      theme: root.dataset.theme,
      density: root.dataset.density,
      preset: root.dataset.preset,
      appearance: root.dataset.appearance,
    };
    const scheme = root.style.colorScheme;
    root.dataset.theme = resolvedTheme;
    root.dataset.density = density;
    root.dataset.preset = preset;
    if (appearance) root.dataset.appearance = appearance;
    root.style.colorScheme = resolvedTheme;
    return () => {
      for (const [key, saved] of Object.entries(previous)) {
        if (saved === undefined) delete root.dataset[key];
        else root.dataset[key] = saved;
      }
      root.style.colorScheme = scheme;
    };
  }, [hydrated, resolvedTheme, density, appearance, preset]);
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export type IqujiThemeScopeProps = Omit<
  IqujiThemeProviderProps,
  "storageKey" | "densityStorageKey" | "presetStorageKey"
> &
  ComponentPropsWithRef<"div">;

/** Local preferences are isolated from the document and from sibling scopes. */
export function IqujiThemeScope({
  children,
  defaultMode = "system",
  density = "standard",
  appearance,
  preset,
  ...props
}: IqujiThemeScopeProps) {
  const parent = useContext(ThemeContext);
  const { value } = usePreferences({
    defaultMode,
    density,
    preset: preset ?? parent?.preset ?? "iquji",
    ...(appearance && { appearance }),
  });
  return (
    <ThemeContext.Provider value={value}>
      <div
        {...props}
        data-iquji-theme-scope=""
        data-theme={value.resolvedTheme}
        data-density={value.density}
        data-preset={
          !parent && !preset && value.preset === "iquji" ? undefined : value.preset
        }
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
