import { type HTMLAttributes, type ReactNode, useId } from "react";
import { classNames } from "../utils.js";

export interface IqujiWorkbenchShellProps
  extends HTMLAttributes<HTMLDivElement> {
  titleBar?: ReactNode;
  rail?: ReactNode;
  toolbar?: ReactNode;
  statusBar?: ReactNode;
  children: ReactNode;
  skipLinkLabel?: string | undefined;
  contentId?: string;
  heightMode?: "container" | "viewport" | undefined;
}

export function IqujiWorkbenchShell({
  children,
  className,
  contentId,
  rail,
  skipLinkLabel,
  titleBar,
  toolbar,
  statusBar,
  heightMode = "container",
  ...divProps
}: IqujiWorkbenchShellProps) {
  const id = useId();
  const target = contentId ?? id;
  return (
    <div
      {...divProps}
      className={classNames("iquji-workbench-shell", className)}
      data-height-mode={heightMode}
    >
      {skipLinkLabel && (
        <a className="iquji-skip-link" href={`#${target}`}>
          {skipLinkLabel}
        </a>
      )}
      {titleBar}
      <div className="iquji-workbench-shell__body">
        {rail}
        <div
          className="iquji-workbench-shell__content"
          id={target}
          tabIndex={-1}
        >
          {toolbar}
          {children}
        </div>
      </div>
      {statusBar}
    </div>
  );
}
