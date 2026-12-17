import {
  type HTMLAttributes,
  type ReactNode,

} from "react";
import { classNames } from "../utils.js";

export type IqujiSettingsLayoutProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  navigation: ReactNode;
  children: ReactNode;
  navigationClassName?: string | undefined;
  contentClassName?: string | undefined;
};

export function IqujiSettingsLayout({
  navigation,
  children,
  className,
  navigationClassName,
  contentClassName,
  ...divProps
}: IqujiSettingsLayoutProps) {
  return (
    <div className={classNames("iquji-settings", className)} {...divProps}>
      <div
        className={classNames(
          "iquji-settings__navigation",
          navigationClassName,
        )}
      >
        {navigation}
      </div>
      <div className={classNames("iquji-settings__content", contentClassName)}>
        {children}
      </div>
    </div>
  );
}
