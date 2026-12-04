"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";
import { GLIDE } from "./motion";
import { Popover } from "./Popover";

export type MenuItem =
  | "divider"
  | { id: string; label: string; icon?: IconName; hint?: string; strong?: boolean; onSelect: () => void };

type MenuProps = {
  label: string;
  items: readonly MenuItem[];
  align?: "start" | "end";
  className?: string;
  panelClassName?: string;
  trigger: (props: {
    "aria-haspopup": "menu";
    "aria-expanded": boolean;
    onClick: () => void;
    onKeyDown: (event: KeyboardEvent) => void;
  }, open: boolean) => ReactNode;
};

const focusOnMount = (node: HTMLElement | null) => node?.focus({ preventScroll: true });

function focusItem(list: HTMLElement, move: "first" | "last" | 1 | -1) {
  const nodes = [...list.querySelectorAll<HTMLElement>('[role="menuitem"]')];
  const current = nodes.findIndex((node) => node === document.activeElement);
  const next = { first: 0, last: nodes.length - 1, "1": (current + 1) % nodes.length, "-1": current <= 0 ? nodes.length - 1 : current - 1 };
  nodes[next[move]]?.focus();
}

export function Menu({ label, items, align, className, panelClassName, trigger }: MenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const onListKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const moves = { ArrowDown: 1, ArrowUp: -1, Home: "first", End: "last" } as const;
    if (event.key in moves) {
      event.preventDefault();
      focusItem(event.currentTarget, moves[event.key as keyof typeof moves]);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align={align}
      className={className}
      panelClassName={cn("w-[234px]", panelClassName)}
      trigger={trigger(
        {
          "aria-haspopup": "menu",
          "aria-expanded": open,
          onClick: () => {
            setActive(null);
            setOpen(!open);
          },
          onKeyDown: (event) => {
            if (event.key !== "ArrowDown" || open) return;
            event.preventDefault();
            setOpen(true);
          },
        },
        open,
      )}
    >
      <div
        ref={focusOnMount}
        role="menu"
        aria-label={label}
        tabIndex={-1}
        className="flex flex-col gap-0.5 outline-none"
        onKeyDown={onListKeyDown}
        onPointerLeave={() => setActive(null)}
      >
        {items.map((item, index) =>
          item === "divider" ? (
            <div key={`divider-${index}`} role="separator" className="mx-1 my-1 h-px bg-(--ds-gray-5)" />
          ) : (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="ds-option"
              onPointerMove={() => setActive(item.id)}
              onFocus={() => setActive(item.id)}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              {active === item.id && (
                <motion.span layoutId={`${id}-active`} className="ds-highlight" transition={GLIDE} />
              )}
              {item.icon && <Icon name={item.icon} size={18} className="relative text-(--ds-gray-11)" />}
              <span className={cn("relative min-w-0 flex-1 truncate text-[16px] leading-[1.4]", item.strong && "font-medium")}>
                {item.label}
              </span>
              {item.hint && <span className="ds-cap relative text-(--ds-gray-11)">{item.hint}</span>}
            </button>
          ),
        )}
      </div>
    </Popover>
  );
}
