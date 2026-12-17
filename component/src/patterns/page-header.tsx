import type { HTMLAttributes, ReactNode } from "react";
import { classNames } from "../utils.js";

export type IqujiPageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "title"> & {
  title: ReactNode;
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  titleId?: string;
};

export function IqujiPageHeader({
  actions,
  className,
  description,
  eyebrow,
  title,
  titleId,
  ...headerProps
}: IqujiPageHeaderProps) {
  return (
    <header
      className={classNames("iquji-page-header", className)}
      {...headerProps}
    >
      <div className="iquji-page-header__copy">
        {eyebrow ? (
          <div className="iquji-page-header__eyebrow">{eyebrow}</div>
        ) : null}
        <h1 id={titleId} tabIndex={-1}>
          {title}
        </h1>
        {description ? (
          <div className="iquji-page-header__description">{description}</div>
        ) : null}
      </div>
      {actions ? (
        <div className="iquji-page-header__actions">{actions}</div>
      ) : null}
    </header>
  );
}
