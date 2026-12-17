import { useRef } from "react";
import { clamp, type Side } from "./geometry.js";

interface DividerProps {
  side: Side;
  controls: string;
  label: string;
  width: number;
  min: number;
  max: number;
  initial: number;
  onResize(width: number): void;
}

export function Divider({
  side,
  controls,
  label,
  width,
  min,
  max,
  initial,
  onResize,
}: DividerProps) {
  const drag = useRef<{ pointer: number; x: number; start: number } | null>(
    null,
  );
  const resize = (next: number) => onResize(clamp(next, min, max));
  const direction = side === "navigation" ? 1 : -1;
  const stop = (event: { pointerId: number }) => {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  };
  return (
    <div
      role="separator"
      aria-controls={controls}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      tabIndex={0}
      data-side={side}
      className="iquji-split-view__divider"
      style={side === "navigation" ? { left: width } : { right: width }}
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {
          pointer: event.pointerId,
          x: event.clientX,
          start: width,
        };
        event.currentTarget.focus();
      }}
      onPointerMove={(event) => {
        const handle = drag.current;
        if (!handle || event.pointerId !== handle.pointer) return;
        resize(handle.start + direction * (event.clientX - handle.x));
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      onDoubleClick={() => resize(initial)}
      onKeyDown={(event) => {
        if (
          event.nativeEvent.isComposing ||
          event.keyCode === 229 ||
          event.ctrlKey ||
          event.altKey ||
          event.metaKey
        )
          return;
        const step = event.shiftKey ? 1 : 10;
        switch (event.key) {
          case "Home":
            resize(min);
            break;
          case "End":
            resize(max);
            break;
          case "ArrowLeft":
            resize(width - direction * step);
            break;
          case "ArrowRight":
            resize(width + direction * step);
            break;
          default:
            return;
        }
        event.preventDefault();
      }}
    />
  );
}
