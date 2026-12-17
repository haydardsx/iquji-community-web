import { IqujiIcon } from "@iquji-community/web-icons";
import {
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { IqujiIconButton } from "../actions/buttons.js";
import { Divider } from "../internal/resize/divider.js";
import {
  constraints,
  fitPanes,
  preferences,
  type IqujiSplitViewGeometry,
  type IqujiWorkbenchSizing,
  type IqujiWorkbenchState,
  type Side,
} from "../internal/resize/geometry.js";
import type { IqujiDocumentTab } from "./document-tabs.js";

export interface IqujiWorkbenchLabels {
  skipToContent?: string;
  navigation?: string;
  primary?: string;
  secondary?: string;
  resizeNavigation?: string;
  resizeSecondary?: string;
  focusPrimary?: string;
  focusSecondary?: string;
  restore?: string;
  documents?: string;
  addDocument?: string;
  closeDocument?: (tab: IqujiDocumentTab) => string;
}

export interface IqujiSplitViewProps {
  toolbar?: ReactNode;
  navigation?: ReactNode;
  primary: ReactNode;
  secondary?: ReactNode;
  labels: IqujiWorkbenchLabels;
  sizing?: IqujiWorkbenchSizing;
  value?: IqujiWorkbenchState;
  defaultValue?: Partial<IqujiWorkbenchState>;
  onChange?: (value: IqujiWorkbenchState) => void;
  onLayoutChange?: (geometry: IqujiSplitViewGeometry) => void;
  /** Keep inactive panes mounted by default so drafts survive layout changes. */
  unmountOnHide?: boolean;
}

function useContainerWidth() {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number>();
  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => setWidth(element.getBoundingClientRect().width);
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { container, width };
}

export function IqujiSplitView({
  navigation,
  primary,
  secondary,
  toolbar,
  labels,
  value,
  defaultValue,
  sizing,
  onChange,
  onLayoutChange,
  unmountOnHide,
}: IqujiSplitViewProps) {
  const id = useId();
  const { container, width } = useContainerWidth();
  const hasNavigation = navigation != null && navigation !== false;
  const hasSecondary = secondary != null && secondary !== false;
  const limits = constraints(sizing);
  const [local, setLocal] = useState(() =>
    preferences(defaultValue, limits, hasSecondary),
  );
  const state = preferences(value ?? local, limits, hasSecondary);
  const update = (change: Partial<IqujiWorkbenchState>) => {
    const next = { ...state, ...change };
    if (!value) setLocal(next);
    onChange?.(next);
  };

  // A temporary pane occupies the workspace only while its preferred split cannot fit.
  const [temporary, setTemporary] = useState<Side | null>(null);
  const available =
    width ?? limits.primary + state.navigationWidth + state.secondaryWidth;
  const fit = (next: IqujiWorkbenchState) =>
    fitPanes(available, next, limits, hasNavigation, hasSecondary);
  const normal = fit(state);
  const focused =
    state.view === "focus-primary" || state.view === "focus-secondary";
  const compact =
    !focused &&
    temporary &&
    (temporary === "navigation" ? hasNavigation : hasSecondary) &&
    !fit({
      ...state,
      navigationCollapsed:
        temporary === "navigation" ? false : state.navigationCollapsed,
      view: temporary === "secondary" ? "split" : state.view,
    })[`${temporary}Width`]
      ? temporary
      : null;
  useLayoutEffect(() => {
    if (temporary && !compact) setTemporary(null);
  }, [temporary, compact]);
  const { navigationWidth, primaryWidth, secondaryWidth } = compact
    ? {
        navigationWidth: compact === "navigation" ? available : 0,
        primaryWidth: 0,
        secondaryWidth: compact === "secondary" ? available : 0,
      }
    : normal;
  const showNavigation = navigationWidth > 0;
  const showSecondary = secondaryWidth > 0;
  const showPrimary = !compact && state.view !== "focus-secondary";
  const previous = useRef<IqujiSplitViewGeometry | null>(null);
  useLayoutEffect(() => {
    const last = previous.current;
    if (
      width === undefined ||
      !onLayoutChange ||
      (last?.navigationWidth === navigationWidth &&
        last.primaryWidth === primaryWidth &&
        last.secondaryWidth === secondaryWidth)
    )
      return;
    previous.current = { navigationWidth, primaryWidth, secondaryWidth };
    onLayoutChange(previous.current);
  }, [width, navigationWidth, primaryWidth, secondaryWidth, onLayoutChange]);

  const navigationButton = useRef<HTMLButtonElement>(null);
  const secondaryButton = useRef<HTMLButtonElement>(null);
  const focusButton = useRef<HTMLButtonElement>(null);
  const focusedPane = useRef<Side | "primary" | null>(null);
  const lastView = useRef<"split" | "primary">("split");
  const restoreView = () =>
    state.view === "focus-primary" || state.view === "focus-secondary"
      ? lastView.current
      : state.view;
  const toggle = (side: Side) => {
    const opened = side === "navigation" ? showNavigation : showSecondary;
    if (compact && compact === side) {
      setTemporary(null);
    } else {
      const next = { ...state, view: restoreView() };
      if (side === "navigation") next.navigationCollapsed = opened;
      else next.view = opened ? "primary" : "split";
      if (!opened && fit(next)[`${side}Width`] === 0) {
        setTemporary(side);
        if (focused) update({ view: next.view });
      } else {
        setTemporary(null);
        update(next);
      }
    }
    (side === "navigation"
      ? navigationButton
      : secondaryButton
    ).current?.focus();
  };
  const focus = (side: "primary" | "secondary") => {
    if (!focused) lastView.current = restoreView();
    setTemporary(null);
    update({
      view: focused
        ? lastView.current
        : side === "primary"
          ? "focus-primary"
          : "focus-secondary",
    });
    focusButton.current?.focus();
  };

  useLayoutEffect(() => {
    const pane = focusedPane.current;
    if (
      !pane ||
      (pane === "primary"
        ? showPrimary
        : pane === "navigation"
          ? showNavigation
          : showSecondary)
    )
      return;
    const doc = container.current?.ownerDocument;
    if (
      doc &&
      (doc.activeElement === doc.body ||
        container.current?.contains(doc.activeElement))
    ) {
      (pane === "navigation"
        ? navigationButton.current
        : (secondaryButton.current ?? navigationButton.current)
      )?.focus();
    }
    focusedPane.current = null;
  }, [showNavigation, showSecondary, showPrimary, container]);

  const pane = (
    name: Side | "primary",
    visible: boolean,
    content: ReactNode,
    label: string,
  ) => (
    <div
      id={`${id}-${name}`}
      role="region"
      aria-label={label}
      data-pane={name}
      className="iquji-split-view__pane"
      hidden={!visible}
      inert={!visible}
      onFocusCapture={() => {
        focusedPane.current = name;
      }}
    >
      {(visible || !unmountOnHide) && content}
    </div>
  );
  const divider = (side: Side, size: number, label: string) => {
    if (!size || !showPrimary) return null;
    const { min, max, initial } = limits[side];
    return (
      <Divider
        side={side}
        label={label}
        controls={`${id}-${side}`}
        min={min}
        max={Math.min(max, size + Math.max(0, primaryWidth - limits.primary))}
        width={size}
        initial={initial}
        onResize={(next) => update({ [`${side}Width`]: next })}
      />
    );
  };

  return (
    <div
      className="iquji-split-view"
      data-view={state.view}
      data-temporary={compact ?? undefined}
    >
      {(toolbar != null || hasNavigation || hasSecondary) && (
        <div className="iquji-split-view__toolbar">
          {hasNavigation && (
            <IqujiIconButton
              compact
              ref={navigationButton}
              label={labels.navigation ?? "Navigation"}
              aria-controls={`${id}-navigation`}
              aria-expanded={showNavigation}
              icon={<IqujiIcon decorative name="panel-left" />}
              onClick={() => toggle("navigation")}
            />
          )}
          <div className="iquji-split-view__actions">{toolbar}</div>
          {!compact && (focused || showNavigation || showSecondary) && (
            <IqujiIconButton
              compact
              ref={focusButton}
              label={
                focused
                  ? (labels.restore ?? "Restore layout")
                  : (labels.focusPrimary ?? "Focus main pane")
              }
              icon={
                <IqujiIcon
                  decorative
                  name={focused ? "minimize" : "maximize"}
                />
              }
              onClick={() => focus("primary")}
            />
          )}
          {!compact && !focused && showSecondary && (
            <IqujiIconButton
              compact
              label={labels.focusSecondary ?? "Focus secondary pane"}
              icon={<IqujiIcon decorative name="chevrons-right" />}
              onClick={() => focus("secondary")}
            />
          )}
          {hasSecondary && (
            <IqujiIconButton
              compact
              ref={secondaryButton}
              label={labels.secondary ?? "Secondary pane"}
              aria-controls={`${id}-secondary`}
              aria-expanded={showSecondary}
              icon={<IqujiIcon decorative name="panel-right" />}
              onClick={() => toggle("secondary")}
            />
          )}
        </div>
      )}
      <div
        className="iquji-split-view__panes"
        ref={container}
        style={{
          gridTemplateColumns: `${navigationWidth}px minmax(0, 1fr) ${secondaryWidth}px`,
        }}
      >
        {hasNavigation &&
          pane(
            "navigation",
            showNavigation,
            navigation,
            labels.navigation ?? "Navigation",
          )}
        {divider(
          "navigation",
          navigationWidth,
          labels.resizeNavigation ?? "Resize navigation",
        )}
        {pane("primary", showPrimary, primary, labels.primary ?? "Main pane")}
        {divider(
          "secondary",
          secondaryWidth,
          labels.resizeSecondary ?? "Resize secondary pane",
        )}
        {hasSecondary &&
          pane(
            "secondary",
            showSecondary,
            secondary,
            labels.secondary ?? "Secondary pane",
          )}
      </div>
    </div>
  );
}
