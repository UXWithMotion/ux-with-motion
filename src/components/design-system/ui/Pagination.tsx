"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { IconButton } from "./Button";
import { GLIDE } from "./motion";

/** Always five slots, so the control never changes width while paging. */
function slots(page: number, count: number): (number | "…")[] {
  if (count <= 5) return Array.from({ length: count }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, "…", count];
  if (page >= count - 2) return [1, "…", count - 2, count - 1, count];
  return [1, "…", page, "…", count];
}

type PaginationProps = { label: string; page: number; count: number; onChange: (page: number) => void };

export function Pagination({ label, page, count, onChange }: PaginationProps) {
  const id = useId();
  return (
    <nav aria-label={label} className="flex items-center gap-0.5 sm:gap-1">
      <IconButton icon="chevron-left" label="Previous page" size={36} disabled={page === 1} className="disabled:bg-transparent" onClick={() => onChange(page - 1)} />
      {slots(page, count).map((slot, index) =>
        slot === "…" ? (
          <span key={`gap-${index}`} aria-hidden="true" className="ds-label w-9 text-center text-(--ds-gray-11)">…</span>
        ) : (
          <button
            key={slot}
            type="button"
            aria-label={`Page ${slot}`}
            aria-current={slot === page ? "page" : undefined}
            className="ds-label relative size-9 rounded-(--ds-r-control) transition-[background-color,color] duration-(--ds-t) hover:bg-(--ds-gray-3) aria-[current=page]:text-(--ds-on-solid)"
            onClick={() => onChange(slot)}
          >
            {slot === page && (
              <motion.span
                layoutId={`${id}-page`}
                layoutDependency={page}
                transition={GLIDE}
                className="absolute inset-0 rounded-[inherit] bg-(--ds-solid)"
              />
            )}
            <span className="relative">{slot}</span>
          </button>
        ),
      )}
      <IconButton icon="chevron-right" label="Next page" size={36} disabled={page === count} className="disabled:bg-transparent" onClick={() => onChange(page + 1)} />
    </nav>
  );
}
