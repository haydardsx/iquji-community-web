import { Tooltip } from "@base-ui/react/tooltip";
import {
  cloneElement,
  type ReactElement,
  type ReactNode,
  useId,
  useState,
} from "react";
import {
  ActionTooltipContext,
  TooltipLayer,
  useTooltipHost,
} from "../internal/action-tooltip.js";
import { classNames } from "../utils.js";

type TooltipTriggerProps = {
  "aria-describedby"?: string;
};

export type IqujiTooltipProps = {
  children: ReactElement<TooltipTriggerProps>;
  content: ReactNode;
  className?: string;
  placement?: "top" | "right" | "bottom" | "left";
};

export function IqujiTooltip({
  children,
  className,
  content,
  placement = "top",
}: IqujiTooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const { container, triggerRef } = useTooltipHost();
  const repeatsLabel =
    typeof content === "string" &&
    "aria-label" in children.props &&
    children.props["aria-label"] === content;
  const trigger = repeatsLabel
    ? children
    : cloneElement(children, {
        "aria-describedby": [children.props["aria-describedby"], tooltipId]
          .filter(Boolean)
          .join(" "),
      });
  return (
    <Tooltip.Root open={open} onOpenChange={setOpen}>
      <Tooltip.Trigger
        ref={triggerRef}
        delay={320}
        render={<span className={classNames("iquji-tooltip", className)} />}
      >
        <ActionTooltipContext.Provider value="explicit">
          {trigger}
        </ActionTooltipContext.Provider>
      </Tooltip.Trigger>
      {/* 首次聚焦前和关闭后也保留可读取的说明。 */}
      {!open && !repeatsLabel && (
        <span hidden id={tooltipId} role="tooltip">
          {content}
        </span>
      )}
      <TooltipLayer
        container={container}
        side={placement}
        id={open ? tooltipId : undefined}
      >
        {content}
      </TooltipLayer>
    </Tooltip.Root>
  );
}
