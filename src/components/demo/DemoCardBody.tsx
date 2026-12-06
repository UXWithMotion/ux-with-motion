"use client";

import type { MouseEvent, ReactNode } from "react";
import Link from "next/link";
import { Pause, Play, SlidersHorizontal } from "lucide-react";
import { DEMO_AREA_ATTR } from "@/lib/demo/coordinator";
import { GhostCursor } from "./GhostCursor";
import { useCardDemo } from "./useCardDemo";

interface DemoCardBodyProps {
  registryId: string;
  title: string;
  href: string;
  /** Stop the demo, e.g. while the component modal covers the gallery. */
  suspended: boolean;
  onCustomize: (event: MouseEvent<HTMLButtonElement>) => void;
  /** The rendered component preview. */
  children: ReactNode;
}

const barButton =
  "grid size-[38px] shrink-0 place-items-center rounded-full transition-[color,background-color,transform] duration-150 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17181A]";

/**
 * A gallery card's preview area, with its ghost-cursor demo, and the
 * always-visible bar below it: name, Play/Pause and Customize.
 */
export function DemoCardBody({
  registryId,
  title,
  href,
  suspended,
  onCustomize,
  children,
}: DemoCardBodyProps) {
  const { areaRef, stageRef, cursorRef, playing, toggle } = useCardDemo(registryId, suspended);
  const areaProps = { [DEMO_AREA_ATTR]: "" };

  return (
    <>
      <div
        ref={areaRef}
        {...areaProps}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full flex-1 flex items-center justify-center bg-transparent pointer-events-auto z-0 min-h-[151px] py-3 px-2 overflow-hidden cursor-default"
      >
        <div ref={stageRef} className="w-full transform flex items-center justify-center scale-[0.9]">
          {children}
        </div>
        <GhostCursor ref={cursorRef} />
      </div>

      {/* Shown on card hover, on keyboard focus, and always on touch screens (no hover). */}
      <div className="relative z-10 mt-auto flex w-full shrink-0 items-center justify-between gap-3 px-[14px] pb-[14px] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100">
        <Link
          href={href}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
              e.preventDefault();
            }
          }}
          className="inline-flex h-[38px] min-w-0 items-center rounded-full px-[4px] font-sans text-[16px] font-medium leading-[1.3] text-[#454545] transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17181A]"
        >
          <span className="truncate">{title}</span>
        </Link>
        <div className="flex shrink-0 items-center gap-[9.5px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            aria-label={playing ? `Pause the ${title} demo` : `Play the ${title} demo`}
            title={playing ? "Pause demo" : "Play demo"}
            className={`${barButton} text-[#454545] hover:bg-black/[0.06] hover:text-black`}
          >
            {playing ? (
              <Pause size={16} strokeWidth={0} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={16} strokeWidth={0} fill="currentColor" className="ml-[2px]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCustomize(e);
            }}
            aria-label={`Customize ${title}`}
            title="Customize"
            className={`${barButton} text-[#454545] hover:bg-black/[0.06] hover:text-black`}
          >
            <SlidersHorizontal size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );
}
