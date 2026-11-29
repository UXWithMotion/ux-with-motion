/**
 * AI Model Picker — the model switcher at the top of a chat.
 *
 * A quiet 36px control-label trigger (the Composer's model pill) opens a
 * white popover that scales out of its anchor with a soft blur. The panel is
 * a 16px squircle with a 1px hairline stroke and a drop-shadow lift; rows are
 * 10px squircles that each fade their own hover wash (also shown on the
 * keyboard-active row), with neutral icon tiles and badges. The active model
 * carries a check that pops in, and an "Extended thinking" switch sits under
 * the list for reasoning models. Every non-round corner uses iOS-style 100%
 * corner smoothing. Fully keyboard operable: ↑ ↓ to move, Enter to pick,
 * Esc to close.
 */
"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Brain, Check, ChevronUp, Feather, Gauge, Zap } from "lucide-react";

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ");

// ─── iOS continuous corners (Figma corner smoothing 100%) ───────────────────
// Same squircle geometry the rest of the library uses (ProductTypeDropdown,
// PdfActionCard), emitted in the path signature RoundedEdgePreviewWrapper can
// rescale. The element is clipped to the squircle; its border is an SVG
// stroke on the same path, because a CSS border would be cut at the corners.

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const toRad = (deg: number) => (deg * Math.PI) / 180;

function squirclePath(width: number, height: number, radius: number, inset = 0): string {
  const w = Math.max(1, width - inset * 2);
  const h = Math.max(1, height - inset * 2);
  const budget = Math.min(w, h) / 2;
  const r = Math.min(Math.max(radius - inset, 0), budget);
  const f = (n: number) => n.toFixed(3);

  if (r <= 0.15) {
    return `M ${f(inset)} ${f(inset)} L ${f(w + inset)} ${f(inset)} L ${f(w + inset)} ${f(h + inset)} L ${f(inset)} ${f(h + inset)} Z`;
  }

  const smoothing = Math.min(1, Math.max(0, budget / r - 1));
  const p = Math.min(2 * r, budget);
  const arcMeasure = 90 * (1 - smoothing);
  const arc = Math.sin(toRad(arcMeasure / 2)) * r * Math.SQRT2;
  const alpha = (90 - arcMeasure) / 2;
  const p3ToP4 = r * Math.tan(toRad(alpha / 2));
  const beta = 45 * smoothing;
  const c = p3ToP4 * Math.cos(toRad(beta));
  const d = c * Math.tan(toRad(beta));
  const b = (p - arc - c - d) / 3;
  const a = 2 * b;

  const [A, C, D, R, ARC] = [a, c, d, r, arc].map(f);
  const APB = f(a + b);
  const APBPC = f(a + b + c);
  const BPC = f(b + c);

  return (
    `M ${f(w - p + inset)} ${f(inset)} ` +
    `c ${A} 0 ${APB} 0 ${APBPC} ${D} ` +
    `a ${R} ${R} 0 0 1 ${ARC} ${ARC} ` +
    `c ${D} ${C} ${D} ${BPC} ${D} ${APBPC} ` +
    `L ${f(w + inset)} ${f(h - p + inset)} ` +
    `c 0 ${A} 0 ${APB} -${D} ${APBPC} ` +
    `a ${R} ${R} 0 0 1 -${ARC} ${ARC} ` +
    `c -${C} ${D} -${BPC} ${D} -${APBPC} ${D} ` +
    `L ${f(p + inset)} ${f(h + inset)} ` +
    `c -${A} 0 -${APB} 0 -${APBPC} -${D} ` +
    `a ${R} ${R} 0 0 1 -${ARC} -${ARC} ` +
    `c -${D} -${C} -${D} -${BPC} -${D} -${APBPC} ` +
    `L ${f(inset)} ${f(p + inset)} ` +
    `c 0 -${A} 0 -${APB} ${D} -${APBPC} ` +
    `a ${R} ${R} 0 0 1 ${ARC} -${ARC} ` +
    `c ${C} -${D} ${BPC} -${D} ${APBPC} -${D} Z`
  );
}

type SquircleBox = { w: number; h: number };

/**
 * Clips an element to a 100%-smoothed squircle that tracks its size.
 * ALWAYS destructure at the call site (the React Compiler lint rejects
 * reading other fields off an object whose field is used as a ref):
 *   const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLDivElement>(16);
 *   <div ref={cardRef} style={{ ...cardStyle, ...rest }} className="relative">
 * borderRadius stays as the pre-measure fallback; the squircle always sits
 * inside it, so there is no flash of square corners.
 */
function useSquircle<T extends HTMLElement>(radius: number) {
  const [node, setNode] = useState<T | null>(null);
  const [box, setBox] = useState<SquircleBox>({ w: 0, h: 0 });

  useIsomorphicLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      const w = node.offsetWidth;
      const h = node.offsetHeight;
      setBox((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);

  const ready = box.w > 0 && box.h > 0;
  const style: React.CSSProperties = {
    borderRadius: radius,
    clipPath: ready ? `path("${squirclePath(box.w, box.h, radius)}")` : undefined,
  };

  return { ref: setNode, box, style };
}

/**
 * The border of a squircle-clipped element, drawn on the same curve.
 * Colour it with Tailwind stroke utilities, e.g.
 * className="stroke-[#d8dee9] group-hover:stroke-[#b0b7c3] group-focus-visible:stroke-[#1f2123]".
 * The parent must be `relative`.
 */
function SquircleStroke({
  box,
  radius,
  width = 1,
  className,
}: {
  box: SquircleBox;
  radius: number;
  width?: number;
  className?: string;
}) {
  if (box.w <= 0 || box.h <= 0) return null;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] size-full overflow-visible"
      viewBox={`0 0 ${box.w} ${box.h}`}
      fill="none"
    >
      <path
        d={squirclePath(box.w, box.h, radius, width / 2)}
        strokeWidth={width}
        className={cn("transition-[stroke] duration-200", className)}
      />
    </svg>
  );
}

// ─── Model picker ────────────────────────────────────────────────────────────

const EASE = [0.22, 1, 0.36, 1] as const;

export type AiModelIcon = "zap" | "gauge" | "brain" | "feather";

export interface AiModelOption {
  id: string;
  name: string;
  description: string;
  icon?: AiModelIcon;
  badge?: string;
}

export interface AiModelPickerProps {
  models?: AiModelOption[];
  /** Initially selected model id. */
  defaultModel?: string;
  /** Open the popover on mount (handy for previews). */
  defaultOpen?: boolean;
  /** Show the extended thinking switch under the list. */
  showThinkingToggle?: boolean;
  onChange?: (model: AiModelOption) => void;
  onThinkingChange?: (enabled: boolean) => void;
  className?: string;
}

const DEFAULT_MODELS: AiModelOption[] = [
  {
    id: "opus",
    name: "Opus",
    description: "Deepest reasoning for complex work",
    icon: "brain",
    badge: "Pro",
  },
  {
    id: "sonnet",
    name: "Sonnet",
    description: "Smart and fast for everyday tasks",
    icon: "gauge",
  },
  {
    id: "haiku",
    name: "Haiku",
    description: "Fastest answers for quick asks",
    icon: "zap",
  },
  {
    id: "writer",
    name: "Writer",
    description: "Tuned for long-form drafting",
    icon: "feather",
    badge: "New",
  },
];

const ICONS: Record<AiModelIcon, typeof Zap> = {
  zap: Zap,
  gauge: Gauge,
  brain: Brain,
  feather: Feather,
};

/** 28px neutral icon tile, 8px squircle. */
function IconTile({ icon }: { icon: AiModelIcon }) {
  const Icon = ICONS[icon];
  const { ref: tileRef, style: tileStyle } = useSquircle<HTMLSpanElement>(8);
  return (
    <span
      ref={tileRef}
      style={tileStyle}
      className="relative grid size-[28px] shrink-0 place-items-center bg-[#f5f6f7]"
    >
      <Icon className="size-[14px] text-[#1f2123]" strokeWidth={2} />
    </span>
  );
}

/** Neutral tag, 6px squircle. */
function Badge({ label }: { label: string }) {
  const { ref: badgeRef, style: badgeStyle } = useSquircle<HTMLSpanElement>(6);
  return (
    <span
      ref={badgeRef}
      style={badgeStyle}
      className="inline-flex h-[18px] shrink-0 items-center px-[6px] text-[10.5px] font-medium leading-none bg-[#f1f3f6] text-[#62646a]"
    >
      {label}
    </span>
  );
}

interface ModelRowProps {
  model: AiModelOption;
  index: number;
  optionId: string;
  active: boolean;
  selected: boolean;
  onHover: (index: number) => void;
  onChoose: (model: AiModelOption) => void;
}

/** One listbox option: 10px squircle row that fades its own wash. */
function ModelRow({
  model,
  index,
  optionId,
  active,
  selected,
  onHover,
  onChoose,
}: ModelRowProps) {
  const { ref: rowRef, style: rowStyle } = useSquircle<HTMLLIElement>(10);
  return (
    <motion.li
      ref={rowRef}
      id={optionId}
      role="option"
      aria-selected={selected}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: 0.022 * index, ease: EASE }}
      onMouseEnter={() => onHover(index)}
      onClick={() => onChoose(model)}
      style={rowStyle}
      className="relative flex cursor-pointer items-center gap-[10px] px-[12px] py-[8px]"
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 bg-[#1f2123]/[0.08] transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)]",
          active ? "opacity-100 duration-[160ms]" : "opacity-0 duration-[220ms]"
        )}
      />
      <IconTile icon={model.icon ?? "zap"} />
      <span className="relative flex min-w-0 flex-1 flex-col gap-[1px]">
        <span
          className={cn(
            "flex items-center gap-[6px] text-[14px] font-medium leading-[1.2] transition-colors duration-[220ms]",
            active || selected ? "text-[#1f2123]" : "text-[#505253]"
          )}
        >
          <span className="truncate">{model.name}</span>
          {model.badge && <Badge label={model.badge} />}
        </span>
        <span className="truncate text-[11.5px] font-medium leading-[15px] text-[#62646a]">
          {model.description}
        </span>
      </span>
      <span className="relative grid size-[16px] shrink-0 place-items-center">
        <AnimatePresence initial={false}>
          {selected && (
            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="grid"
            >
              <Check className="size-[16px] text-[#1f2123]" strokeWidth={2.2} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.li>
  );
}

/** "Extended thinking" switch row, 10px squircle with a focus stroke. */
function ThinkingRow({
  checked,
  onToggle,
}: {
  checked: boolean;
  onToggle: () => void;
}) {
  const { ref: rowRef, box: rowBox, style: rowStyle } = useSquircle<HTMLButtonElement>(10);
  return (
    <button
      ref={rowRef}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      style={rowStyle}
      className="group relative flex w-full cursor-pointer items-center justify-between gap-[10px] px-[12px] py-[8px] text-left focus-visible:outline-none"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[#1f2123]/[0.08] opacity-0 transition-opacity duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-hover:duration-[160ms]"
      />
      <SquircleStroke
        box={rowBox}
        radius={10}
        width={1.5}
        className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
      />
      <span className="relative flex min-w-0 flex-col gap-[1px]">
        <span className="text-[14px] font-medium leading-[1.2] text-[#1f2123]">
          Extended thinking
        </span>
        <span className="text-[11.5px] font-medium leading-[15px] text-[#62646a]">
          Reason step by step before answering
        </span>
      </span>
      <span
        className={cn(
          "relative flex h-[20px] w-[36px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-200",
          checked ? "justify-end bg-[#111]" : "justify-start bg-[#d8dee9]"
        )}
      >
        <motion.span
          layout="position"
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="size-[16px] rounded-full bg-white"
        />
      </span>
    </button>
  );
}

export function AiModelPicker({
  models = DEFAULT_MODELS,
  defaultModel,
  defaultOpen = false,
  showThinkingToggle = true,
  onChange,
  onThinkingChange,
  className,
}: AiModelPickerProps) {
  const list = models.length > 0 ? models : DEFAULT_MODELS;
  const listId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const {
    ref: triggerSquircleRef,
    box: triggerBox,
    style: triggerStyle,
  } = useSquircle<HTMLButtonElement>(8);
  const setTriggerNode = useCallback(
    (node: HTMLButtonElement | null) => {
      triggerRef.current = node;
      triggerSquircleRef(node);
    },
    [triggerSquircleRef]
  );

  const { ref: panelRef, style: panelStyle } = useSquircle<HTMLDivElement>(16);

  const [open, setOpen] = useState(defaultOpen);
  const [selectedId, setSelectedId] = useState(defaultModel ?? list[0].id);
  const [hovered, setHovered] = useState<number>(() =>
    Math.max(0, list.findIndex((m) => m.id === (defaultModel ?? list[0].id)))
  );
  const [thinking, setThinking] = useState(true);

  const selected = list.find((m) => m.id === selectedId) ?? list[0];
  const SelectedIcon = ICONS[selected.icon ?? "zap"];

  // Follow the defaultOpen control without an effect
  const [syncedOpen, setSyncedOpen] = useState(defaultOpen);
  if (syncedOpen !== defaultOpen) {
    setSyncedOpen(defaultOpen);
    setOpen(defaultOpen);
  }

  const selectedIndex = Math.max(0, list.findIndex((m) => m.id === selectedId));

  // Opening always lands the active row on the selected model
  const setMenuOpen = useCallback(
    (next: boolean) => {
      if (next) setHovered(selectedIndex);
      setOpen(next);
    },
    [selectedIndex]
  );

  // Close on outside pointer
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const choose = useCallback(
    (model: AiModelOption) => {
      setSelectedId(model.id);
      onChange?.(model);
      setOpen(false);
      triggerRef.current?.focus();
    },
    [onChange]
  );

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    // Listbox navigation belongs to the trigger only; the switch keeps its own keys
    if (e.target !== triggerRef.current) return;
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setMenuOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHovered((i) => (i + 1) % list.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHovered((i) => (i <= 0 ? list.length - 1 : i - 1));
    } else if (e.key === "Enter" && hovered >= 0) {
      e.preventDefault();
      choose(list[hovered]);
    }
  };

  const toggleThinking = () => {
    const next = !thinking;
    setThinking(next);
    onThinkingChange?.(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        onKeyDown={onKeyDown}
        className={cn(
          "relative flex w-full max-w-[300px] flex-col items-center font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="model-popover"
              initial={{ height: 0, opacity: 0, marginBottom: 0 }}
              animate={{ height: "auto", opacity: 1, marginBottom: 8 }}
              exit={{ height: 0, opacity: 0, marginBottom: 0 }}
              transition={{
                height: { duration: 0.3, ease: EASE },
                marginBottom: { duration: 0.3, ease: EASE },
                opacity: { duration: 0.22, ease: EASE },
              }}
              className="w-full max-w-[300px] overflow-hidden"
            >
              <motion.div
                initial={{ scale: 0.96, y: 6, filter: "blur(6px)" }}
                animate={{ scale: 1, y: 0, filter: "blur(0px)" }}
                exit={{ scale: 0.97, y: 4, filter: "blur(4px)" }}
                transition={{ duration: 0.28, ease: EASE }}
                style={{ transformOrigin: "bottom center" }}
                className="w-full"
              >
                <div
                  ref={panelRef}
                  style={panelStyle}
                  className="relative bg-white p-[8px]"
                >
                  <ul
                    id={listId}
                    role="listbox"
                    aria-label="Choose a model"
                    onMouseLeave={() => setHovered(selectedIndex)}
                    className="relative flex flex-col gap-[2px]"
                  >
                    {list.map((model, i) => (
                      <ModelRow
                        key={model.id}
                        model={model}
                        index={i}
                        optionId={`${listId}-${i}`}
                        active={hovered === i}
                        selected={model.id === selectedId}
                        onHover={setHovered}
                        onChoose={choose}
                      />
                    ))}
                  </ul>

                  {showThinkingToggle && (
                    <>
                      <div aria-hidden className="relative mx-[12px] my-[4px] h-px bg-[#eef1f4]" />
                      <ThinkingRow checked={thinking} onToggle={toggleThinking} />
                    </>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          layout="position"
          ref={setTriggerNode}
          type="button"
          onClick={() => setMenuOpen(!open)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && hovered >= 0 ? `${listId}-${hovered}` : undefined}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          style={triggerStyle}
          className={cn(
            "group relative flex h-[34px] cursor-pointer items-center gap-[6px] px-[10px] text-[13px] font-medium leading-[18px] text-[#333] transition-colors duration-200 focus-visible:outline-none",
            open ? "bg-[#f1f3f6]" : "hover:bg-[#f1f3f6]"
          )}
        >
          <SquircleStroke
            box={triggerBox}
            radius={8}
            width={1.5}
            className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
          />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={selected.id}
              initial={{ opacity: 0, y: 12, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -12, filter: "blur(5px)" }}
              transition={{ duration: 0.48, ease: EASE }}
              className="flex items-center gap-[6px] whitespace-nowrap"
            >
              <SelectedIcon className="size-[15px] text-[#62646a]" strokeWidth={2} />
              {selected.name}
              {thinking && showThinkingToggle && (
                <span className="text-[12px] font-medium leading-[16px] text-[#62646a]">
                  · Thinking
                </span>
              )}
            </motion.span>
          </AnimatePresence>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="grid"
          >
            <ChevronUp className="size-[15px] text-[#62646a]" strokeWidth={2.2} />
          </motion.span>
        </motion.button>
      </div>
    </MotionConfig>
  );
}

export default AiModelPicker;
