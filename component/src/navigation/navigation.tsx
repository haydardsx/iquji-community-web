import { type ReactNode, useId, useRef } from "react";
import { nextTab } from "../internal/selection/tabs.js";
import { classNames } from "../utils.js";

export type IqujiTab<Value extends string> = {
  label: ReactNode;
  value: Value;
  disabled?: boolean;
};

export type IqujiTabsProps<Value extends string> = {
  id?: string;
  label: string;
  tabs: readonly IqujiTab<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  className?: string;
  panelId?: string;
  variant?: "underline" | "segmented";
};

export function IqujiTabs<Value extends string>({
  id,
  className,
  label,
  onChange,
  panelId,
  tabs,
  value,
  variant = "underline",
}: IqujiTabsProps<Value>) {
  const generatedId = useId();
  const tabsId = id ?? generatedId;
  const refs = useRef(new Map<Value, HTMLButtonElement>());
  const enabled = tabs.filter((tab) => !tab.disabled);
  const selectedEnabled = enabled.some((tab) => tab.value === value);

  return (
    <div
      aria-label={label}
      className={classNames(
        "iquji-tabs",
        variant === "segmented" && "iquji-tabs--segmented",
        className,
      )}
      id={tabsId}
      role="tablist"
    >
      {tabs.map((tab) => {
        const selected = !tab.disabled && tab.value === value;
        return (
          <button
            aria-controls={panelId}
            aria-selected={selected}
            disabled={tab.disabled}
            id={`${tabsId}-${tab.value}`}
            key={tab.value}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => {
              const next = nextTab(
                event,
                tab.value,
                enabled.map((item) => item.value),
              );
              if (next === undefined) return;
              event.preventDefault();
              onChange(next);
              refs.current.get(next)?.focus();
            }}
            ref={(element) => {
              if (element) {
                refs.current.set(tab.value, element);
              } else {
                refs.current.delete(tab.value);
              }
            }}
            role="tab"
            tabIndex={
              !tab.disabled &&
              (selected || (!selectedEnabled && tab === enabled[0]))
                ? 0
                : -1
            }
            type="button"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
