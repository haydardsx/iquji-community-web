import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
  forwardRef,
} from "react";
import { ActionTooltip } from "../internal/action-tooltip.js";

function blockActivation(event: MouseEvent<HTMLElement>) {
  event.preventDefault();
  event.stopPropagation();
}

function ariaDisabled(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return props["aria-disabled"] === true || props["aria-disabled"] === "true";
}

export type IqujiIconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children" | "title"
> & {
  label: string;
  icon: ReactNode;
  compact?: boolean;
  loading?: boolean;
  variant?: "secondary" | "ghost" | "primary" | "danger";
};

export const IqujiIconButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, IqujiIconButtonProps>(
  function IqujiIconButton(
    {
      className,
      compact = false,
      disabled,
      icon,
      label,
      loading = false,
      type = "button",
      variant = "ghost",
      ...buttonProps
    },
    ref,
  ) {
    const names = [
      "iquji-icon-button",
      `iquji-icon-button--${variant}`,
      compact ? "iquji-icon-button--compact" : null,
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const button = (
      <button
        {...buttonProps}
        aria-busy={loading || undefined}
        aria-label={label}
        className={names}
        disabled={disabled || loading}
        onClick={
          ariaDisabled(buttonProps) ? blockActivation : buttonProps.onClick
        }
        ref={ref}
        title={label}
        type={type}
      >
        {loading ? (
          <span aria-hidden="true" className="iquji-button__spinner" />
        ) : (
          <span aria-hidden="true" className="iquji-icon-button__icon">
            {icon}
          </span>
        )}
      </button>
    );
    return <ActionTooltip button={button} label={label} />;
  },
);

export type IqujiButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "text"
  | "danger"
  | "inverse";

export type IqujiButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className"
> & {
  variant?: IqujiButtonVariant;
  compact?: boolean;
  block?: boolean;
  className?: string;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  loading?: boolean;
  allowLabelWrap?: boolean;
};

function ButtonContent({
  children,
  iconStart,
  iconEnd,
  loading,
}: Pick<IqujiButtonProps, "children" | "iconStart" | "iconEnd" | "loading">) {
  return (
    <>
      {iconStart ? (
        <span className="iquji-button__icon" aria-hidden="true">
          {iconStart}
        </span>
      ) : null}
      {typeof children === "string" || typeof children === "number" ? (
        <span className="iquji-button__label">{children}</span>
      ) : (
        children
      )}
      {iconEnd ? (
        <span className="iquji-button__icon" aria-hidden="true">
          {iconEnd}
        </span>
      ) : null}
      {loading && <span className="iquji-button__spinner" aria-hidden="true" />}
    </>
  );
}

export const IqujiButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, IqujiButtonProps>(
  function IqujiButton(
    {
      allowLabelWrap = false,
      block = false,
      children,
      className,
      compact = false,
      disabled,
      iconEnd,
      iconStart,
      loading = false,
      type = "button",
      variant = "primary",
      ...buttonProps
    },
    ref,
  ) {
    const names = [
      "iquji-button",
      `iquji-button--${variant}`,
      compact ? "iquji-button--compact" : null,
      block ? "iquji-button--block" : null,
      allowLabelWrap ? "iquji-button--allow-label-wrap" : null,
      className,
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <button
        {...buttonProps}
        aria-busy={loading || undefined}
        className={names}
        disabled={disabled || loading}
        onClick={
          ariaDisabled(buttonProps) ? blockActivation : buttonProps.onClick
        }
        ref={ref}
        type={type}
      >
        <ButtonContent iconStart={iconStart} iconEnd={iconEnd} loading={loading}>
          {children}
        </ButtonContent>
      </button>
    );
  },
);

export type IqujiButtonLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "className"
> & {
  disabled?: boolean;
  variant?: IqujiButtonVariant;
  compact?: boolean;
  block?: boolean;
  className?: string;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  loading?: boolean;
  allowLabelWrap?: boolean;
};

export function IqujiButtonLink({
  "aria-disabled": ariaDisabled,
  allowLabelWrap = false,
  block = false,
  children,
  className,
  compact = false,
  disabled = false,
  href,
  iconEnd,
  iconStart,
  loading = false,
  onClick,
  tabIndex,
  variant = "primary",
  ...anchorProps
}: IqujiButtonLinkProps) {
  const blocked =
    disabled || loading || ariaDisabled === true || ariaDisabled === "true";
  const names = [
    "iquji-button-link",
    `iquji-button-link--${variant}`,
    compact ? "iquji-button-link--compact" : null,
    block ? "iquji-button-link--block" : null,
    allowLabelWrap ? "iquji-button-link--allow-label-wrap" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <a
      {...anchorProps}
      aria-busy={loading || undefined}
      aria-disabled={blocked || undefined}
      className={names}
      data-loading={loading || undefined}
      href={blocked ? undefined : href}
      role={anchorProps.role ?? (blocked ? "link" : undefined)}
      onClick={blocked ? blockActivation : onClick}
      tabIndex={blocked ? -1 : tabIndex}
    >
      <ButtonContent iconStart={iconStart} iconEnd={iconEnd} loading={loading}>
        {children}
      </ButtonContent>
    </a>
  );
}
