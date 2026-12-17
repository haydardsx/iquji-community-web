import { IqujiIcon } from "@iquji-community/web-icons";
import { type ReactElement, type ReactNode, useState } from "react";
import type { IqujiTone } from "../feedback/feedback.js";
import { IqujiProgressBar } from "../data-display/progress-bar.js";
import { IqujiPopover } from "../overlays/floating.js";
import { classNames } from "../utils.js";

export type IqujiAccountUsage = {
  label: string;
  value: number;
  valueText?: ReactNode;
  tone?: IqujiTone;
};

export type IqujiAccountItem = {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  shortcut?: ReactNode;
  keyshortcuts?: string;
  trailing?: ReactNode;
  disabled?: boolean;
  tone?: "neutral" | "danger";
  onSelect?: (() => void) | undefined;
};

export type IqujiAccountSection = {
  key: string;
  items: readonly IqujiAccountItem[];
};

export type IqujiAccountCardProps = {
  name: ReactNode;
  secondary?: ReactNode;
  badge?: ReactNode;
  avatar?: ReactNode;
  avatarLabel?: string;
  avatarTone?: "accent" | "success" | "neutral";
  usage?: IqujiAccountUsage;
  sections: readonly IqujiAccountSection[];
  footer?: ReactNode;
  onItemSelect?: ((item: IqujiAccountItem) => void) | undefined;
  className?: string | undefined;
};

export type IqujiAccountPopoverProps = {
  card: IqujiAccountCardProps;
  trigger?: ReactElement;
  triggerLabel: string;
  open?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  closeOnSelect?: boolean | undefined;
};

type AccountAvatarProps = {
  avatar?: ReactNode | undefined;
  avatarLabel?: string | undefined;
  avatarTone?: "accent" | "success" | "neutral" | undefined;
  size: "sm" | "md";
};

function AccountAvatar({
  avatar,
  avatarLabel,
  avatarTone = "accent",
  size,
}: AccountAvatarProps) {
  return (
    <span
      className={
        size === "sm"
          ? "iquji-account__trigger-avatar"
          : "iquji-account-card__avatar"
      }
      data-tone={avatarTone}
    >
      {avatar ??
        avatarLabel ??
        (size === "sm" ? (
          <IqujiIcon decorative name="user" size={16} />
        ) : (
          <IqujiIcon decorative name="user" size={20} />
        ))}
    </span>
  );
}

export function IqujiAccountCard({
  name,
  secondary,
  badge,
  avatar,
  avatarLabel,
  avatarTone,
  usage,
  sections,
  footer,
  onItemSelect,
  className,
}: IqujiAccountCardProps) {
  return (
    <div className={classNames("iquji-account-card", className)}>
      <div className="iquji-account-card__header">
        <AccountAvatar
          avatar={avatar}
          avatarLabel={avatarLabel}
          avatarTone={avatarTone}
          size="md"
        />
        <div className="iquji-account-card__identity">
          <span className="iquji-account-card__name">{name}</span>
          {secondary ? (
            <span className="iquji-account-card__secondary">{secondary}</span>
          ) : null}
          {badge ? (
            <span className="iquji-account-card__badge">{badge}</span>
          ) : null}
        </div>
      </div>

      {usage ? (
        <IqujiProgressBar
          label={usage.label}
          value={usage.value}
          tone={usage.tone ?? "info"}
          showValue={usage.valueText !== undefined}
          formatValue={() => usage.valueText}
        />
      ) : null}

      <div className="iquji-account-card__sections">
        {sections.map((section) => (
          <div className="iquji-account-card__section" key={section.key}>
            {section.items.map((item) => (
              <button
                aria-keyshortcuts={item.keyshortcuts}
                className="iquji-account-card__item"
                data-tone={item.tone ?? "neutral"}
                disabled={item.disabled}
                key={item.key}
                onClick={() => {
                  item.onSelect?.();
                  onItemSelect?.(item);
                }}
                type="button"
              >
                {item.icon ? (
                  <span
                    aria-hidden="true"
                    className="iquji-account-card__item-icon"
                  >
                    {item.icon}
                  </span>
                ) : null}
                <span className="iquji-account-card__item-label">
                  {item.label}
                </span>
                {item.shortcut ? (
                  <span
                    aria-hidden="true"
                    className="iquji-account-card__item-shortcut"
                  >
                    {item.shortcut}
                  </span>
                ) : null}
                {item.trailing ? (
                  <span
                    aria-hidden="true"
                    className="iquji-account-card__item-trailing"
                  >
                    {item.trailing}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ))}
      </div>

      {footer ? (
        <div className="iquji-account-card__footer">{footer}</div>
      ) : null}
    </div>
  );
}

export function IqujiAccountPopover({
  card,
  trigger,
  triggerLabel,
  open,
  onOpenChange,
  closeOnSelect = true,
}: IqujiAccountPopoverProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const actualOpen = open ?? internalOpen;

  const changeOpen = (next: boolean) => {
    if (open === undefined) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  const triggerElement = trigger ?? (
    <button
      aria-label={triggerLabel}
      className="iquji-account__trigger"
      type="button"
    >
      <AccountAvatar
        avatar={card.avatar}
        avatarLabel={card.avatarLabel}
        avatarTone={card.avatarTone}
        size="sm"
      />
    </button>
  );

  return (
    <IqujiPopover
      align="start"
      onOpenChange={changeOpen}
      open={actualOpen}
      side="top"
      trigger={triggerElement}
    >
      <IqujiAccountCard
        {...card}
        onItemSelect={(item) => {
          card.onItemSelect?.(item);
          if (closeOnSelect) {
            changeOpen(false);
          }
        }}
      />
    </IqujiPopover>
  );
}
