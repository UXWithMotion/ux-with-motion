"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Collapse } from "../ui/Collapse";
import { Icon, type IconName } from "../ui/Icon";
import { GLIDE } from "../ui/motion";

type Layer = { id: string; label: string; icon: IconName; children?: Layer[] };

const LAYERS: Layer[] = [
  { id: "box", label: "Box", icon: "box" },
  {
    id: "grid", label: "Grid", icon: "grid",
    children: [
      { id: "image-1", label: "Image", icon: "image" },
      { id: "image-2", label: "Image", icon: "image" },
      { id: "text", label: "Text", icon: "text" },
    ],
  },
];

export function LayerTree() {
  const id = useId();
  const [selected, setSelected] = useState("box");
  const [expanded, setExpanded] = useState(true);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === "ArrowRight" && selected === "grid") setExpanded(true);
    if (event.key === "ArrowLeft") {
      setExpanded(false);
      setSelected("grid");
      event.currentTarget.querySelector<HTMLElement>(`[data-layer="grid"]`)?.focus();
    }
    if (!step) return;
    event.preventDefault();
    const nodes = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-layer]")].filter((node) => !node.closest("[inert]"));
    const next = nodes[nodes.findIndex((node) => node === document.activeElement) + step];
    next?.focus();
    if (next?.dataset.layer) setSelected(next.dataset.layer);
  };

  const row = (layer: Layer, level: number) => (
    <button
      type="button"
      role="treeitem"
      data-layer={layer.id}
      aria-selected={selected === layer.id}
      aria-level={level}
      aria-expanded={layer.children ? expanded : undefined}
      tabIndex={selected === layer.id ? 0 : -1}
      className={cn("ds-option text-[16px] leading-[1.4]", selected === layer.id && "font-medium", level === 1 && layer.id !== "grid" && "font-medium")}
      style={{ gap: 8, paddingLeft: level === 2 ? 36 : 10 }}
      onClick={() => {
        setSelected(layer.id);
        if (layer.children && selected === layer.id) setExpanded(!expanded);
      }}
    >
      {selected === layer.id && (
        <motion.span layoutId={`${id}-row`} layoutDependency={selected} className="ds-highlight" transition={GLIDE} style={{ background: "var(--ds-soft)" }} />
      )}
      {layer.children && (
        <span
          className="relative -m-1 grid size-[22px] place-items-center rounded text-(--ds-gray-9) hover:text-(--ds-gray-12)"
          onClick={(event) => {
            event.stopPropagation();
            setExpanded(!expanded);
          }}
        >
          <Icon
            name="chevron-right"
            size={14}
            style={{ transform: expanded ? "rotate(90deg)" : undefined, transition: "transform 220ms var(--ds-out)" }}
          />
        </span>
      )}
      <Icon name={layer.icon} size={18} className={cn("relative", level === 2 && "text-(--ds-gray-10)")} />
      <span className="relative">{layer.label}</span>
    </button>
  );

  return (
    <div
      role="tree"
      aria-label="Layers"
      className="flex flex-col gap-0.5 rounded-[calc(14px*var(--ds-r))] border border-(--ds-gray-5) p-1"
      onKeyDown={onKeyDown}
    >
      {LAYERS.map((layer) => (
        <div key={layer.id} role="none">
          {row(layer, 1)}
          {layer.children && (
            <Collapse open={expanded}>
              <div role="group" className="flex flex-col gap-0.5 pt-0.5">
                {layer.children.map((child) => <div key={child.id} role="none">{row(child, 2)}</div>)}
              </div>
            </Collapse>
          )}
        </div>
      ))}
    </div>
  );
}
