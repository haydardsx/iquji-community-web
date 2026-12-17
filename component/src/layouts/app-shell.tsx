import type { MouseEventHandler, ReactNode } from "react";
export type IqujiAppNavigationItem = {
  id: string;
  label: string;
  href?: string;
  icon?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onNavigate?: MouseEventHandler<HTMLAnchorElement>;
  onIntent?: () => void;
};

export type IqujiAppShellProps = {
  brand: ReactNode;
  navigationLabel: string;
  header: ReactNode;
  children: ReactNode;
  mainId?: string;
  skipLinkLabel?: string;
} & (
  | {navigation: readonly IqujiAppNavigationItem[]; navigationGroups?: never}
  | {navigation?: never; navigationGroups: readonly {id:string;label:string;items:readonly IqujiAppNavigationItem[]}[]}
);

const renderNavigationItem = (item: IqujiAppNavigationItem) => {
  const content = (
    <>
      {item.icon}
      <span>{item.label}</span>
    </>
  );
  return item.disabled || !item.href ? (
    <button
      aria-label={item.label}
      className="iquji-app-shell__navigation-item"
      data-disabled="true"
      disabled
      key={item.id}
      type="button"
    >
      {content}
    </button>
  ) : (
    <a
      aria-label={item.label}
      aria-current={item.active ? "page" : undefined}
      className="iquji-app-shell__navigation-item"
      data-active={item.active || undefined}
      href={item.href}
      key={item.id}
      onClick={item.onNavigate}
      onFocus={item.onIntent}
      onMouseEnter={item.onIntent}
    >
      {content}
    </a>
  );
};

export function IqujiAppShell({
  brand,
  navigationLabel,
  navigation,
  navigationGroups,
  header,
  children,
  mainId = "iquji-main-content",
  skipLinkLabel,
}: IqujiAppShellProps) {
  return (
    <div className="iquji-app-shell">
      {skipLinkLabel ? (
        <a className="iquji-skip-link" href={`#${mainId}`}>
          {skipLinkLabel}
        </a>
      ) : null}
      <aside className="iquji-app-shell__sidebar">
        <div className="iquji-app-shell__brand">{brand}</div>
        <nav
          aria-label={navigationLabel}
          className="iquji-app-shell__navigation"
        >
          {navigationGroups
            ? navigationGroups.map((group) => (
                <section
                  aria-labelledby={`${group.id}-navigation-heading`}
                  className="iquji-app-shell__navigation-group"
                  key={group.id}
                >
                  <h2
                    className="iquji-app-shell__navigation-heading"
                    id={`${group.id}-navigation-heading`}
                  >
                    {group.label}
                  </h2>
                  {group.items.map(renderNavigationItem)}
                </section>
              ))
            : navigation.map(renderNavigationItem)}
        </nav>
      </aside>
      <div className="iquji-app-shell__workspace">
        <header className="iquji-app-shell__header">{header}</header>
        <main className="iquji-app-shell__main" id={mainId} tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}
