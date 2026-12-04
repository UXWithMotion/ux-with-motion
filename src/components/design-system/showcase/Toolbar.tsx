"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Tooltip } from "../ui/Bits";
import { Button } from "../ui/Button";
import { Icon, type IconName } from "../ui/Icon";
import { Menu, type MenuItem } from "../ui/Menu";
import { GLIDE } from "../ui/motion";
import { moveSelection } from "../ui/Segmented";
import { Swap } from "../ui/Swap";

const TOOLS: { id: string; icon: IconName; label: string }[] = [
  { id: "add", icon: "plus", label: "Add" },
  { id: "grid", icon: "grid", label: "Grid" },
  { id: "frame", icon: "box", label: "Frame" },
  { id: "text", icon: "text", label: "Text" },
  { id: "motion", icon: "bolt", label: "Motion" },
  { id: "share", icon: "share", label: "Share" },
];

export function Toolbar() {
  const id = useId();
  const [tool, setTool] = useState("grid");
  const [done, setDone] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const act = (message: string) => () => {
    setDone(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setDone(null), 1500);
  };
  const items: MenuItem[] = [
    { id: "duplicate", label: "Duplicate", icon: "copy", hint: "⌘D", onSelect: act("Duplicated") },
    { id: "rename", label: "Rename", icon: "text", hint: "⌘R", onSelect: act("Renamed") },
    { id: "share", label: "Share", icon: "share", hint: "⌘S", onSelect: act("Shared") },
    "divider",
    { id: "delete", label: "Delete", icon: "trash", hint: "⌫", strong: true, onSelect: act("Deleted") },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        role="radiogroup"
        aria-label="Tool"
        className="flex gap-0.5 rounded-[calc(12px*var(--ds-r))] border border-(--ds-gray-6) p-1"
        onKeyDown={(event) => moveSelection(event, "radio")}
      >
        {TOOLS.map((item) => (
          <Tooltip key={item.id} label={item.label}>
            <button
              type="button"
              role="radio"
              aria-checked={tool === item.id}
              aria-label={item.label}
              tabIndex={tool === item.id ? 0 : -1}
              className="relative grid size-[38px] place-items-center rounded-[calc(8px*var(--ds-r))] transition-transform duration-150 ease-(--ds-out) active:scale-[0.92]"
              onClick={() => setTool(item.id)}
            >
              {tool === item.id && (
                <motion.span layoutId={`${id}-tool`} layoutDependency={tool} className="absolute inset-0 rounded-[inherit] bg-(--ds-soft)" transition={GLIDE} />
              )}
              <Icon name={item.icon} className="relative" />
            </button>
          </Tooltip>
        ))}
      </div>
      <Menu
        label="Actions"
        align="end"
        items={items}
        trigger={(props, open) => (
          <Button variant="outline" {...props} className="min-w-[127px]">
            <Swap id={done ?? "idle"} y={8}>
              {done ? (
                <span className="inline-flex items-center gap-1.5"><Icon name="check" size={18} />{done}</span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  Actions
                  <Icon name="chevron-down" size={18} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform 220ms var(--ds-out)" }} />
                </span>
              )}
            </Swap>
          </Button>
        )}
      />
    </div>
  );
}
