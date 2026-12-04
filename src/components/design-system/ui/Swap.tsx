"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_OUT } from "./motion";

type SwapProps = { id: string | number; children: ReactNode; className?: string; y?: number; blur?: number };

/** Crossfades its content through a small blur whenever `id` changes. */
export function Swap({ id, children, className, y = 0, blur = 5 }: SwapProps) {
  return (
    <span className={cn("ds-swap", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          className="ds-swap-item"
          initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          exit={{ opacity: 0, y: -y, filter: `blur(${blur}px)`, transition: { duration: 0.14 } }}
          transition={{ duration: 0.22, ease: EASE_OUT }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Rolls only the characters that changed. Positions count from the right so digits line up. */
export function RollingText({ value, className }: { value: string; className?: string }) {
  const characters = [...value];
  return (
    <span className={cn("inline-flex", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex whitespace-pre">
        {characters.map((character, index) => (
          <Swap key={characters.length - index} id={character} y={10}>
            {character}
          </Swap>
        ))}
      </span>
    </span>
  );
}
