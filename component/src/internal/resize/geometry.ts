export type IqujiWorkbenchView =
  | "primary"
  | "split"
  | "focus-primary"
  | "focus-secondary";

export interface IqujiWorkbenchState {
  view: IqujiWorkbenchView;
  navigationCollapsed: boolean;
  navigationWidth: number;
  secondaryWidth: number;
}

export interface IqujiSplitViewGeometry {
  navigationWidth: number;
  primaryWidth: number;
  secondaryWidth: number;
}

export interface IqujiWorkbenchSizing {
  navigationMinWidth?: number;
  navigationMaxWidth?: number;
  primaryMinWidth?: number;
  secondaryMinWidth?: number;
  secondaryMaxWidth?: number;
}

export type Side = "navigation" | "secondary";

export function clamp(width: number, min: number, max: number) {
  return Math.max(min, Math.min(max, width));
}

function size(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) && value > 0
    ? value
    : fallback;
}

export function constraints(options: IqujiWorkbenchSizing = {}) {
  const navigationMin = size(options.navigationMinWidth, 180);
  const secondaryMin = size(options.secondaryMinWidth, 280);
  return {
    navigation: {
      min: navigationMin,
      max: Math.max(navigationMin, size(options.navigationMaxWidth, 420)),
      initial: 240,
    },
    secondary: {
      min: secondaryMin,
      max: Math.max(secondaryMin, size(options.secondaryMaxWidth, 640)),
      initial: 420,
    },
    primary: size(options.primaryMinWidth, 480),
  };
}

type Limits = ReturnType<typeof constraints>;

export function preferences(
  input: Partial<IqujiWorkbenchState> | undefined,
  limits: Limits,
  secondary: boolean,
): IqujiWorkbenchState {
  let view = input?.view ?? (secondary ? "split" : "primary");
  if (!secondary && (view === "split" || view === "focus-secondary"))
    view = "primary";
  const width = (side: Side) => {
    const { initial, min, max } = limits[side];
    return clamp(size(input?.[`${side}Width`], initial), min, max);
  };
  return {
    view,
    navigationCollapsed: input?.navigationCollapsed ?? false,
    navigationWidth: width("navigation"),
    secondaryWidth: width("secondary"),
  };
}

// Side dividers straddle pane edges. They consume no grid track.
export function fitPanes(
  width: number,
  state: IqujiWorkbenchState,
  limits: Limits,
  navigation: boolean,
  secondary: boolean,
): IqujiSplitViewGeometry {
  if (state.view === "focus-secondary" && secondary)
    return { navigationWidth: 0, primaryWidth: 0, secondaryWidth: width };
  if (state.view === "focus-primary")
    return { navigationWidth: 0, primaryWidth: width, secondaryWidth: 0 };
  const space = Math.max(0, width - limits.primary);
  const showNavigation =
    navigation && !state.navigationCollapsed && space >= limits.navigation.min;
  const showSecondary =
    secondary &&
    state.view === "split" &&
    space >=
      (showNavigation ? limits.navigation.min : 0) + limits.secondary.min;
  const navigationWidth = showNavigation
    ? Math.min(
        state.navigationWidth,
        space - (showSecondary ? limits.secondary.min : 0),
      )
    : 0;
  const secondaryWidth = showSecondary
    ? Math.min(state.secondaryWidth, space - navigationWidth)
    : 0;
  return {
    navigationWidth,
    primaryWidth: width - navigationWidth - secondaryWidth,
    secondaryWidth,
  };
}
