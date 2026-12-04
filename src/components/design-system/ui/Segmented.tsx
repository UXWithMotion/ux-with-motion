"use client";

import { useId, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { GLIDE } from "./motion";

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: ReactNode }[];
  onChange: (value: T) => void;
  className?: string;
  segmentClassName?: string;
};

/** Arrow keys move the selection, the way a native radio group behaves. */
export function moveSelection(event: KeyboardEvent<HTMLElement>, role: "radio" | "tab") {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const nodes = [...event.currentTarget.querySelectorAll<HTMLElement>(`[role="${role}"]`)];
  const index = nodes.findIndex((node) => node === document.activeElement);
  const next = nodes[(index + step + nodes.length) % nodes.length];
  next?.focus();
  next?.click();
}

export function Segmented<T extends string>({
  label, value, options, onChange, className, segmentClassName,
}: SegmentedProps<T>) {
  const id = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("ds-segment-track", className)}
      onKeyDown={(event) => moveSelection(event, "radio")}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            className={cn("ds-segment ds-label", segmentClassName)}
            onClick={() => onChange(option.value)}
          >
            {checked && (
              <motion.span layoutId={`${id}-thumb`} layoutDependency={value} className="ds-segment-thumb" transition={GLIDE} />
            )}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

type TabsProps<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  panelId: string;
};

export function Tabs<T extends string>({ label, value, options, onChange, panelId }: TabsProps<T>) {
  const id = useId();
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-5 overflow-x-auto border-b border-(--ds-gray-6) [scrollbar-width:none]"
      onKeyDown={(event) => moveSelection(event, "tab")}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            id={`${panelId}-${option.value}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            className={cn(
              "relative px-1 pb-3.5 pt-3 text-[16px] leading-[1.4] transition-colors duration-(--ds-t) hover:text-(--ds-gray-12)",
              selected ? "font-medium text-(--ds-gray-12)" : "text-(--ds-gray-11)",
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
            {selected && (
              <motion.span
                layoutId={`${id}-line`}
                layoutDependency={value}
                transition={GLIDE}
                className="absolute inset-x-0 bottom-0 h-0.5 bg-(--ds-solid)"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
