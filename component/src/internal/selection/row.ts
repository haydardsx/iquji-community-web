import type { MouseEvent } from "react";

/** 行内独立操作及通过 React 门户冒泡的事件不触发行选择。 */
export function rowClickTarget(event: MouseEvent<HTMLElement>) {
  const { currentTarget, target } = event;
  if (
    event.defaultPrevented ||
    !(target instanceof Element) ||
    !currentTarget.contains(target)
  ) {
    return null;
  }
  const control = target.closest(
    'button, a, input, select, textarea, label, summary, [contenteditable], [role="button"], [role="link"], [role="menuitem"], [role="option"], [role="switch"], [role="checkbox"], [role="radio"], [role="combobox"], [role="textbox"], [role="slider"], [data-tree-actions], [data-no-row-click]',
  );
  return control && currentTarget.contains(control) ? null : target;
}
