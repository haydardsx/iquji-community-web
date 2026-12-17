import type { ReactNode } from "react";
import { IqujiTooltip } from "../overlays/tooltip.js";
import { classNames } from "../utils.js";

export type IqujiNavigationRailItem = {
  id: string;
  label: string;
  icon: ReactNode;
  tooltip?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  href?: string;
  onSelect?: (() => void) | undefined;
  onIntent?: (() => void) | undefined;
  badge?: ReactNode;
};

export type IqujiNavigationRailProps = {
  label: string;
  items: readonly IqujiNavigationRailItem[];
  footer?: ReactNode;
  showDivider?: boolean | undefined;
  className?: string | undefined;
};

export function IqujiNavigationRail({
  label,
  items,
  footer,
  showDivider = true,
  className,
}: IqujiNavigationRailProps) {
  return (
    <aside
      className={classNames("iquji-navigation-rail", className)}
      data-show-divider={showDivider ? "true" : "false"}
    >
      <nav aria-label={label} className="iquji-navigation-rail__nav">
        {items.map((item) => {
          const content = (
            <>
              <span aria-hidden="true" className="iquji-navigation-rail__icon">
                {item.icon}
              </span>
              {item.badge ? (
                <span
                  className="iquji-navigation-rail__badge"
                  data-custom={
                    typeof item.badge !== "string" &&
                    typeof item.badge !== "number"
                      ? "true"
                      : undefined
                  }
                >
                  {item.badge}
                </span>
              ) : null}
            </>
          );
          const trigger =
            item.href && !item.disabled ? (
              <a
                aria-current={item.active ? "page" : undefined}
                aria-label={item.label}
                className="iquji-navigation-rail__item"
                data-active={item.active || undefined}
                href={item.href}
                onClick={item.onSelect}
                onFocus={item.disabled ? undefined : item.onIntent}
                onMouseEnter={item.disabled ? undefined : item.onIntent}
              >
                {content}
              </a>
            ) : (
              <button
                aria-current={item.active ? "page" : undefined}
                aria-label={item.label}
                className="iquji-navigation-rail__item"
                data-active={item.active || undefined}
                disabled={item.disabled}
                onFocus={item.disabled ? undefined : item.onIntent}
                onMouseEnter={item.disabled ? undefined : item.onIntent}
                onClick={item.disabled ? undefined : item.onSelect}
                type="button"
              >
                {content}
              </button>
            );

          return (
            <IqujiTooltip
              content={item.tooltip ?? item.label}
              key={item.id}
              placement="right"
            >
              {trigger}
            </IqujiTooltip>
          );
        })}
      </nav>
      {footer ? (
        <div className="iquji-navigation-rail__footer">{footer}</div>
      ) : null}
    </aside>
  );
}
