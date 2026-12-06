import type { Ref } from "react";
import { MousePointer2 } from "lucide-react";
import type { CursorController } from "@/lib/demo/engine";

interface GhostCursorProps {
  ref: Ref<HTMLDivElement>;
}

/**
 * The demo's pointer. It is positioned imperatively (see
 * createCursorController) so travel never re-renders the card.
 */
export function GhostCursor({ ref }: GhostCursorProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-visible="false"
      data-pressed="false"
      className="group/cursor pointer-events-none absolute left-0 top-0 z-30 opacity-0 transition-opacity duration-200 ease-out will-change-transform data-[visible=true]:opacity-100"
    >
      <MousePointer2
        size={22}
        strokeWidth={1.6}
        color="#FFFFFF"
        fill="#986523"
        className="-ml-[4px] -mt-[4px] origin-[4px_4px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.28)] transition-transform duration-100 ease-out group-data-[pressed=true]/cursor:scale-[0.84]"
      />
    </div>
  );
}

export function createCursorController(el: HTMLElement): CursorController {
  return {
    moveTo(x, y) {
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    },
    setVisible(visible) {
      el.dataset.visible = String(visible);
    },
    setPressed(pressed) {
      el.dataset.pressed = String(pressed);
    },
  };
}
