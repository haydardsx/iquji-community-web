import { Tooltip } from "@base-ui/react/tooltip";
import {
  type ButtonHTMLAttributes,
  cloneElement,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from "react";

import {useIqujiOverlayContainer} from "./overlay/overlay-scope.js";
const ActionTooltipContext = createContext(false);

/** 为作用域中的图标操作启用统一的悬停与键盘提示。 */
export function IqujiActionTooltipProvider({ children }: { children: ReactNode }) {
  const enabled = useContext(ActionTooltipContext);
  if (enabled) return <>{children}</>;
  return (
    <ActionTooltipContext.Provider value={true}>
      <Tooltip.Provider delay={320} timeout={450}>{children}</Tooltip.Provider>
    </ActionTooltipContext.Provider>
  );
}

export function ActionTooltip({
  button,
  label,
}: {
  button: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
  label: string;
}) {
  const enabled = useContext(ActionTooltipContext);
  const container = useIqujiOverlayContainer();
  if (!enabled) return button;
  return (
    <Tooltip.Root disableHoverablePopup>
      <Tooltip.Trigger
        data-iquji-titlebar-icon=""
        data-popup-open={undefined}
        disabled={
          button.props.disabled ||
          button.props["aria-disabled"] === true ||
          button.props["aria-disabled"] === "true"
        }
        id={button.props.id}
        render={cloneElement(button, { title: undefined })}
      />
      <Tooltip.Portal container={container}>
        <Tooltip.Positioner
          className="iquji-action-tip-positioner"
          collisionPadding={6}
          side="bottom"
          sideOffset={4}
        >
          <Tooltip.Popup className="iquji-action-tip" role="tooltip">
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
