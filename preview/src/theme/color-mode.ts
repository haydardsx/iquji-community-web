import {
  type IqujiResolvedTheme,
  type IqujiThemeMode,
  parseIqujiThemeMode,
  resolveIqujiThemeMode,
} from "@iquji-community/web-theme";
import { useLayoutEffect, useSyncExternalStore } from "react";

// 使用站点已有的存储键，区分「始终浅色」与「系统当前为浅色」。
const key = "rspress-theme-appearance";
const media = "(prefers-color-scheme: dark)";
let mode: IqujiThemeMode | undefined;
const listeners = new Set<() => void>();

function currentMode() {
  if (!mode) {
    try {
      mode = parseIqujiThemeMode(localStorage.getItem(key)) ?? "system";
    } catch {
      mode = "system";
    }
  }
  return mode;
}
function sync() {
  for (const change of listeners) change();
}
function restore(event: StorageEvent) {
  if (event.key !== key && event.key !== null) return;
  mode = undefined;
  sync();
}
function subscribe(change: () => void) {
  listeners.add(change);
  if (listeners.size === 1) window.addEventListener("storage", restore);
  return () => {
    listeners.delete(change);
    if (!listeners.size) window.removeEventListener("storage", restore);
  };
}
export function setColorMode(next: IqujiThemeMode) {
  mode = next;
  try {
    localStorage.setItem(key, next === "system" ? "auto" : next);
  } catch {}
  sync();
}
export const useColorMode = () =>
  useSyncExternalStore(subscribe, currentMode, () => "system" as const);
const subscribeSystem = (change: () => void) => {
  const query = window.matchMedia(media);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

// 同步导航、代码高亮与局部示例。切换风格和明暗时均保留正在编辑的内容。
export function useThemeState(): readonly [
  IqujiResolvedTheme,
  (next: IqujiResolvedTheme) => void,
] {
  const systemDark = useSyncExternalStore(
    subscribeSystem,
    () => window.matchMedia(media).matches,
    () => false,
  );
  const theme = resolveIqujiThemeMode(useColorMode(), systemDark);
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("rp-dark", theme === "dark");
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }, [theme]);
  return [theme, setColorMode];
}
