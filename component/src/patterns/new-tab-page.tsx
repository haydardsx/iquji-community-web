import type { ReactNode } from "react";
import { useId } from "react";
import { IqujiButton } from "../actions/buttons.js";

export type IqujiNewTabPageProps = {
  heading: ReactNode;
  items: readonly {
    id: string;
    label: ReactNode;
    icon?: ReactNode;
    disabled?: boolean;
  }[];
  onSelect(id: string): void;
};

/** 在工作台标签内展示当前可打开的入口。 */
export function IqujiNewTabPage({
  heading,
  items,
  onSelect,
}: IqujiNewTabPageProps) {
  const headingId = useId();
  return (
    <section className="iquji-new-tab-page" aria-labelledby={headingId}>
      <div className="iquji-new-tab-page__content">
        <h2 id={headingId}>{heading}</h2>
        <div className="iquji-new-tab-page__grid">
          {items.map((item) => (
            <IqujiButton
              key={item.id}
              className="iquji-new-tab-page__item"
              variant="ghost"
              disabled={item.disabled}
              onClick={() => onSelect(item.id)}
            >
              {item.icon && (
                <span aria-hidden="true" className="iquji-new-tab-page__icon">
                  {item.icon}
                </span>
              )}
              <span>{item.label}</span>
            </IqujiButton>
          ))}
        </div>
      </div>
    </section>
  );
}
