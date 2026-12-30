import { Tooltip } from "@base-ui/react/tooltip";
import {
  type ButtonHTMLAttributes,
  cloneElement,
  createContext,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useRef,
} from "react";

import {
  type IqujiOverlayContainer,
  useIqujiOverlayContainer,
} from "./overlay/overlay-scope.js";

export const ActionTooltipContext = createContext<
  "native" | "auto" | "explicit"
>("native");

/** 为作用域中的图标操作启用统一的悬停与键盘提示。 */
export function IqujiActionTooltipProvider({
  children,
}: {
  children: ReactNode;
}) {
  const mode = useContext(ActionTooltipContext);
  if (mode !== "native") return <>{children}</>;
  return (
    <ActionTooltipContext.Provider value="auto">
      <Tooltip.Provider delay={320} timeout={450}>
        {children}
      </Tooltip.Provider>
    </ActionTooltipContext.Provider>
  );
}

/** 显式宿主（包括尚未挂载的 null）优先，否则保留触发器所在的局部主题和影子树。 */
export function useTooltipHost() {
  const container = useIqujiOverlayContainer();
  const local = useRef<HTMLElement | ShadowRoot | null>(null);
  const triggerRef = useCallback((trigger: HTMLElement | null) => {
    const root = trigger?.getRootNode();
    local.current =
      trigger?.closest<HTMLElement>("[data-iquji-theme-scope]") ??
      (typeof ShadowRoot !== "undefined" && root instanceof ShadowRoot
        ? root
        : null);
  }, []);
  return container === undefined
    ? { container: local, triggerRef }
    : { container, triggerRef: undefined };
}

export function TooltipLayer({
  children,
  container,
  id,
  side,
}: {
  children: ReactNode;
  container: IqujiOverlayContainer;
  id?: string | undefined;
  side: "top" | "right" | "bottom" | "left";
}) {
  return (
    <Tooltip.Portal container={container}>
      <Tooltip.Positioner
        className="iquji-action-tip-positioner"
        collisionPadding={6}
        side={side}
        sideOffset={4}
      >
        <Tooltip.Popup
          {...(id && { id })}
          className="iquji-action-tip"
          role="tooltip"
        >
          {children}
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  );
}

export function ActionTooltip({
  button,
  label,
}: {
  button: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
  label: string;
}) {
  const mode = useContext(ActionTooltipContext);
  const { container, triggerRef } = useTooltipHost();
  if (mode === "native") return button;
  const trigger = cloneElement(button, { title: undefined });
  if (mode === "explicit") return trigger;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger
        ref={triggerRef}
        data-iquji-titlebar-icon=""
        data-popup-open={undefined}
        disabled={
          button.props.disabled ||
          button.props["aria-disabled"] === true ||
          button.props["aria-disabled"] === "true"
        }
        id={button.props.id}
        render={trigger}
      />
      <TooltipLayer container={container} side="bottom">
        {label}
      </TooltipLayer>
    </Tooltip.Root>
  );
}
