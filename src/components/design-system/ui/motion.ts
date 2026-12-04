/** Shared timings: quick, decelerating, and faster out than in. */
export const EASE_OUT = [0.23, 1, 0.32, 1] as const;
export const GLIDE = { type: "spring", duration: 0.38, bounce: 0.14 } as const;

export const POP = {
  initial: { opacity: 0, scale: 0.96, filter: "blur(6px)" },
  animate: { opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } },
  exit: { opacity: 0, scale: 0.98, filter: "blur(4px)", transition: { duration: 0.12 } },
  transition: { duration: 0.2, ease: EASE_OUT },
} as const;

/** For rows, chips and messages that join or leave a list. */
export const ITEM = {
  initial: { opacity: 0, y: 8, scale: 0.98, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } },
  exit: { opacity: 0, scale: 0.97, filter: "blur(6px)", transition: { duration: 0.16 } },
  transition: { duration: 0.28, ease: EASE_OUT },
} as const;
