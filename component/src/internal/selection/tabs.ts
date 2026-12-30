import type { KeyboardEvent } from "react";

/** 只在可用页签之间移动，组合输入和修饰键留给宿主。 */
export function nextTab<T extends string>(
  event: KeyboardEvent<HTMLButtonElement>,
  current: T,
  enabled: readonly T[],
): T | undefined {
  if (
    !enabled.length ||
    event.defaultPrevented ||
    event.nativeEvent.isComposing ||
    event.keyCode === 229 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return;
  const index = enabled.indexOf(current);
  if (index < 0) return;
  switch (event.key) {
    case "ArrowRight":
    case "ArrowLeft": {
      const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
      const step = (event.key === "ArrowRight") !== rtl ? 1 : -1;
      return enabled[(index + enabled.length + step) % enabled.length];
    }
    case "Home":
      return enabled[0];
    case "End":
      return enabled.at(-1);
  }
}
