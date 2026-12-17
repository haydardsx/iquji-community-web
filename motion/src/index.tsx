import { domAnimation, LazyMotion, MotionConfig, m } from "framer-motion";
import type { ReactNode } from "react";

import {
  IQUJI_MOTION_DURATION,
  IQUJI_MOTION_EASING,
} from "./theme-defaults.js";
export { IQUJI_MOTION_DURATION, IQUJI_MOTION_EASING };

export const IQUJI_MOTION_PRESETS = {
  control: {
    duration: IQUJI_MOTION_DURATION.control,
    ease: IQUJI_MOTION_EASING.standard,
  },
  overlay: {
    duration: IQUJI_MOTION_DURATION.overlay,
    ease: IQUJI_MOTION_EASING.enter,
  },
  route: {
    duration: IQUJI_MOTION_DURATION.route,
    ease: IQUJI_MOTION_EASING.enter,
  },
} as const;

export const IQUJI_MOTION_VARIANTS = {
  route: {
    initial: { opacity: 1, y: 4 },
    enter: { opacity: 1, y: 0 },
  },
  overlay: {
    initial: { opacity: 0, scale: 0.99 },
    enter: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.99 },
  },
  item: {
    initial: { opacity: 0, y: 3 },
    enter: { opacity: 1, y: 0 },
  },
} as const;

export const IqujiMotion: typeof m = m;

export type IqujiMotionProviderProps = {
  children: ReactNode;
};

export function IqujiMotionProvider({ children }: IqujiMotionProviderProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig
        reducedMotion="user"
        transition={IQUJI_MOTION_PRESETS.control}
      >
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
