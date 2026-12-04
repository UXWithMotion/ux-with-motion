"use client";

import { useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";
import { GLIDE } from "./motion";
import { Popover } from "./Popover";
import { Swap } from "./Swap";

export type SelectOption<T extends string> = {
  value: T;
  label: string;
  hint?: string;
  lead?: ReactNode;
  style?: CSSProperties;
};

type SelectProps<T extends string> = {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  /** Replaces the default field-style trigger content; the chevron is always added. */
  renderValue?: (option: SelectOption<T>) => ReactNode;
  align?: "start" | "end";
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
  chevronSize?: number;
};

/** Select-only combobox: focus stays on the trigger, arrow keys and typing move the active option. */
export function Select<T extends string>({
  label, value, options, onChange, renderValue, align, className, triggerClassName, panelClassName, chevronSize = 18,
}: SelectProps<T>) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: "", at: 0 });
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];

  const show = () => {
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (index: number) => {
    onChange(options[index].value);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      if (open) setActive(moves[event.key]);
      else show();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else show();
    } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = event.timeStamp;
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + event.key.toLowerCase(), at: now };
      const match = options.findIndex((option) => option.label.toLowerCase().startsWith(typed.current.text));
      if (match === -1) return;
      setActive(match);
      if (!open) setOpen(true);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      align={align}
      className={className}
      panelClassName={cn("ds-scroll max-h-[320px] min-w-full overflow-y-auto", panelClassName)}
      trigger={
        <button
          type="button"
          role="combobox"
          aria-label={`${label}: ${selected.label}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open ? `${id}-${active}` : undefined}
          data-active={open}
          className={cn("text-left", triggerClassName ?? "ds-field w-full")}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onKeyDown}
        >
          <span className="flex min-w-0 flex-1 items-center">
            {renderValue ? (
              renderValue(selected)
            ) : (
              <Swap id={selected.value} className="ds-body min-w-0">
                <span className="truncate">{selected.label}</span>
              </Swap>
            )}
          </span>
          <Icon
            name="chevron-down"
            size={chevronSize}
            style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 220ms var(--ds-out)" }}
          />
        </button>
      }
    >
      <div role="listbox" id={`${id}-list`} aria-label={label} className="flex flex-col gap-0.5">
        {options.map((option, index) => (
          <div
            key={option.value}
            id={`${id}-${index}`}
            role="option"
            aria-selected={option.value === value}
            className="ds-option ds-label"
            style={option.style}
            onPointerMove={() => setActive(index)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => choose(index)}
          >
            {active === index && (
              <motion.span layoutId={`${id}-active`} className="ds-highlight" transition={GLIDE} />
            )}
            {option.lead && <span className="relative">{option.lead}</span>}
            <span className="relative flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate">{option.label}</span>
              {option.hint && <span className="ds-cap font-normal text-(--ds-gray-11)">{option.hint}</span>}
            </span>
            <Icon
              name="check"
              size={18}
              className="relative"
              style={{ opacity: option.value === value ? 1 : 0, transition: "opacity 160ms ease" }}
            />
          </div>
        ))}
      </div>
    </Popover>
  );
}
