import type {HTMLAttributes,ReactNode} from "react";
export type IqujiPanelProps = HTMLAttributes<HTMLElement> & {
  header?: ReactNode;
  className?: string;
};

export function IqujiPanel({
  className,
  header,
  children,
  ...sectionProps
}: IqujiPanelProps) {
  const names = ["iquji-panel", className].filter(Boolean).join(" ");
  return (
    <section className={names} {...sectionProps}>
      {header ? (
        <header className="iquji-panel__header">{header}</header>
      ) : null}
      {children}
    </section>
  );
}

export type IqujiEmptyStateProps = HTMLAttributes<HTMLElement> & {
  icon?: ReactNode;
  title?: string;
  titleId?: string;
  body?: string;
  action?: ReactNode;
  className?: string;
};

export function IqujiEmptyState({
  action,
  body,
  className,
  icon,
  title,
  titleId,
  children,
  ...sectionProps
}: IqujiEmptyStateProps) {
  const names = ["iquji-empty-state", className].filter(Boolean).join(" ");
  return (
    <section className={names} {...sectionProps}>
      {icon ? (
        <span className="iquji-empty-state__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      {title ? <h2 id={titleId}>{title}</h2> : null}
      {body ? <p>{body}</p> : null}
      {children}
      {action ? (
        <div className="iquji-empty-state__action">{action}</div>
      ) : null}
    </section>
  );
}

export type IqujiLoadingStateProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  className?: string;
};

export function IqujiLoadingState({
  className,
  label,
  ...divProps
}: IqujiLoadingStateProps) {
  const names = ["iquji-loading-state", className].filter(Boolean).join(" ");
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className={names}
      role="status"
      {...divProps}
    >
      <span className="iquji-loading-state__spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
