import { IqujiIcon } from "@iquji-community/web-icons";
import {
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IqujiIconButton } from "../actions/buttons.js";
import { nextTab } from "../internal/selection/tabs.js";
import { classNames } from "../utils.js";

export interface IqujiDocumentTab {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  dirty?: boolean;
  closable?: boolean;
  disabled?: boolean;
  closeLabel?: string;
  content?: ReactNode;
}

export interface IqujiDocumentTabsProps {
  tabs: readonly IqujiDocumentTab[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  label: string;
  onClose?: (id: string) => void;
  onAdd?: () => void;
  addLabel?: string | undefined;
  closeLabel?: ((tab: IqujiDocumentTab) => string) | undefined;
  className?: string;
  unmountOnHide?: boolean | undefined;
}

export function IqujiDocumentTabs({
  tabs,
  activeId,
  defaultActiveId,
  label,
  onActiveChange,
  onClose,
  onAdd,
  addLabel = "New document",
  closeLabel,
  className,
  unmountOnHide,
}: IqujiDocumentTabsProps) {
  const prefix = useId();
  const [local, setLocal] = useState(defaultActiveId);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const add = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<{ id: string; next: string | null } | null>(null);
  const enabled = tabs.filter((tab) => !tab.disabled).map((tab) => tab.id);
  const requested = activeId === undefined ? local : activeId;
  const selected =
    requested != null && enabled.includes(requested)
      ? requested
      : (enabled[0] ?? null);
  const current = tabs.find((tab) => tab.id === selected);
  const select = (id: string | null) => {
    if (activeId === undefined) setLocal(id);
    onActiveChange?.(id);
  };
  const close = (id: string) => {
    const index = enabled.indexOf(id);
    if (index === -1 || !onClose) return;
    pending.current = {
      id,
      next:
        selected === id
          ? (enabled[index + 1] ?? enabled[index - 1] ?? null)
          : selected,
    };
    onClose(id);
  };

  // The owner may defer removal for an unsaved-changes prompt.
  useLayoutEffect(() => {
    const action = pending.current;
    if (!action || tabs.some((tab) => tab.id === action.id)) return;
    pending.current = null;
    const next =
      action.next !== null && enabled.includes(action.next)
        ? action.next
        : selected;
    if (requested === action.id || activeId === undefined) select(next);
    const target = next !== null ? buttons.current.get(next) : null;
    (target ?? add.current ?? root.current)?.focus();
  });

  return (
    <div
      className={classNames("iquji-document-tabs", className)}
      ref={root}
      tabIndex={-1}
    >
      <div className="iquji-document-tabs__header">
        {tabs.length > 0 && (
          <div
            role="tablist"
            aria-label={label}
            className="iquji-document-tabs__list"
          >
            {tabs.map((tab, index) => {
              const active = selected === tab.id;
              const canClose =
                !!onClose && !tab.disabled && tab.closable !== false;
              return (
                <div
                  className="iquji-document-tab"
                  data-active={active || undefined}
                  key={tab.id}
                  role="presentation"
                >
                  <button
                    type="button"
                    role="tab"
                    id={`${prefix}-tab-${index}`}
                    aria-controls={
                      tab.content !== undefined
                        ? `${prefix}-panel-${index}`
                        : undefined
                    }
                    aria-selected={active}
                    className="iquji-document-tab__select"
                    disabled={tab.disabled}
                    tabIndex={active ? 0 : -1}
                    onClick={() => select(tab.id)}
                    ref={(element) => {
                      if (element) buttons.current.set(tab.id, element);
                      else buttons.current.delete(tab.id);
                    }}
                    onKeyDown={(event) => {
                      const next = nextTab(event, tab.id, enabled);
                      if (next !== undefined) {
                        event.preventDefault();
                        select(next);
                        buttons.current.get(next)?.focus();
                      } else if (
                        canClose &&
                        event.key === "Delete" &&
                        !event.nativeEvent.isComposing &&
                        event.keyCode !== 229 &&
                        !event.altKey &&
                        !event.ctrlKey &&
                        !event.metaKey &&
                        !event.shiftKey
                      ) {
                        event.preventDefault();
                        close(tab.id);
                      }
                    }}
                  >
                    {tab.icon && <span aria-hidden="true">{tab.icon}</span>}
                    <span className="iquji-document-tab__label">
                      {tab.label}
                    </span>
                    {tab.dirty && (
                      <span
                        aria-hidden="true"
                        className="iquji-document-tab__dirty"
                      />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {onClose && current && current.closable !== false && (
          <IqujiIconButton
            compact
            label={
              current.closeLabel ??
              closeLabel?.(current) ??
              `Close ${typeof current.label === "string" ? current.label : current.id}`
            }
            className="iquji-document-tab__close"
            icon={<IqujiIcon decorative name="close" size={16} />}
            onClick={() => close(current.id)}
          />
        )}
        {onAdd && (
          <IqujiIconButton
            compact
            label={addLabel}
            ref={add}
            icon={<IqujiIcon decorative name="plus" size={16} />}
            onClick={onAdd}
          />
        )}
      </div>
      {tabs.map(
        (tab, index) =>
          tab.content !== undefined && (
            <div
              key={tab.id}
              role="tabpanel"
              id={`${prefix}-panel-${index}`}
              aria-labelledby={`${prefix}-tab-${index}`}
              className="iquji-document-tabs__panel"
              tabIndex={0}
              hidden={tab.id !== selected}
              inert={tab.id !== selected}
            >
              {(!unmountOnHide || tab.id === selected) && tab.content}
            </div>
          ),
      )}
    </div>
  );
}
