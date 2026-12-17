import type { HTMLAttributes, ReactNode } from "react";
import { classNames } from "../utils.js";

export type IqujiTableFrameProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
  busy?: boolean;
  toolbar?: ReactNode;
};

export function IqujiTableFrame({
  busy = false,
  children,
  className,
  label,
  toolbar,
  ...divProps
}: IqujiTableFrameProps) {
  return (
    <div
      aria-busy={busy}
      className={classNames("iquji-table-frame", className)}
      {...divProps}
    >
      {toolbar ? (
        <div className="iquji-table-frame__toolbar">{toolbar}</div>
      ) : null}
      <section
        aria-label={label}
        className="iquji-table-frame__scroller"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: 横向滚动区域必须能够由键盘聚焦和滚动。
        tabIndex={0}
      >
        {children}
      </section>
    </div>
  );
}
