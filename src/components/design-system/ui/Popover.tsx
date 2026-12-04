"use client";

import { useCallback, useEffect, useRef, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/design-system/color";
import { POP } from "./motion";

const GAP = 8;
const EDGE = 12;

type PopoverProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Must contain the element carrying `aria-haspopup`: it gets focus back on Escape. */
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
  panelClassName?: string;
  role?: "dialog";
  label?: string;
};

/** Opens under its trigger, flips above when there is no room, and stays inside the viewport. */
export function Popover({
  open, onOpenChange, trigger, children, align = "start", className, panelClassName, role, label,
}: PopoverProps) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, onOpenChange]);

  const place = useCallback(
    (panel: HTMLDivElement | null) => {
      const anchor = panel?.parentElement?.getBoundingClientRect();
      if (!panel || !anchor) return;
      const { offsetWidth: width, offsetHeight: height } = panel;
      const below = window.innerHeight - anchor.bottom;
      const above = below < height + GAP + EDGE && anchor.top > below;
      const minLeft = EDGE - anchor.left;
      const maxLeft = document.documentElement.clientWidth - EDGE - width - anchor.left;
      const left = clamp(align === "end" ? anchor.width - width : 0, minLeft, Math.max(minLeft, maxLeft));
      panel.style.left = `${left}px`;
      panel.style[above ? "bottom" : "top"] = `calc(100% + ${GAP}px)`;
      panel.style.transformOrigin = `${clamp(anchor.width / 2 - left, 0, width)}px ${above ? "100%" : "0%"}`;
    },
    [align],
  );

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !open) return;
    event.stopPropagation();
    onOpenChange(false);
    root.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();
  };
  const onBlur = (event: FocusEvent) => {
    if (open && event.relatedTarget instanceof Node && !root.current?.contains(event.relatedTarget)) onOpenChange(false);
  };

  return (
    <div ref={root} className={cn("relative", className)} onKeyDown={onKeyDown} onBlur={onBlur}>
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={place}
            role={role}
            aria-label={label}
            className={cn("ds-pop ds-lift-2 absolute", panelClassName)}
            {...POP}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
