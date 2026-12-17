import type { KeyboardEvent } from "react";

/** Move only within enabled tabs. Composition and modified keystrokes belong to the host. */
export function nextTab<T extends string>(
  event: KeyboardEvent<HTMLButtonElement>,
  current: T,
  enabled: readonly T[],
): T | undefined {
  if (
    !enabled.length ||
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
      return enabled[(index + 1) % enabled.length];
    case "ArrowLeft":
      return enabled[(index + enabled.length - 1) % enabled.length];
    case "Home":
      return enabled[0];
    case "End":
      return enabled.at(-1);
  }
}
