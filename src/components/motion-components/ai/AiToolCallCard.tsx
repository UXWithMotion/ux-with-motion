/**
 * AI Tool Call Card — an agent showing its work.
 *
 * Steps run in sequence: each node moves pending → running (spinning ring)
 * → done (check that pops in), while the rail segment below a finished node
 * fills like a progress bar. Search steps reveal their result pills one by
 * one. While the agent is busy the header label breathes with a per-letter
 * opacity wave in solid grey, then swaps to a summary with a replay control;
 * the whole card folds to its header on click. The card is a white surface
 * with iOS-style continuous (100% smoothed) corners and a 1px hairline
 * stroke — no shadow, solid colours only.
 */
"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BookOpen,
  Braces,
  Check,
  ChevronDown,
  Globe,
  RotateCcw,
  Search,
  type LucideIcon,
} from "lucide-react";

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

export type AiToolKind = "search" | "read" | "code" | "browse";

export interface AiToolStep {
  kind: AiToolKind;
  title: string;
  detail?: string;
  /** Result chips revealed when the step finishes (e.g. domains). */
  results?: string[];
}

export interface AiToolCallCardProps {
  steps?: AiToolStep[];
  /** Header while running. */
  runningLabel?: string;
  /** Run the steps automatically on mount. */
  autoPlay?: boolean;
  /** Milliseconds each step spends running. */
  stepDuration?: number;
  /** Start with the steps visible. */
  defaultOpen?: boolean;
  onComplete?: () => void;
  className?: string;
}

const DEFAULT_STEPS: AiToolStep[] = [
  {
    kind: "search",
    title: "Searched the web",
    detail: "spring damping ratio for UI motion",
    results: ["motion.dev", "web.dev", "nngroup.com"],
  },
  {
    kind: "read",
    title: "Read 3 pages",
    detail: "Collected guidance on easing and duration",
  },
  {
    kind: "code",
    title: "Ran analysis",
    detail: "Compared 12 spring presets by settle time",
  },
  {
    kind: "browse",
    title: "Checked the docs",
    detail: "Verified framer-motion transition API",
  },
];

const KIND_ICON: Record<AiToolKind, LucideIcon> = {
  search: Search,
  read: BookOpen,
  code: Braces,
  browse: Globe,
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Solid-colour "thinking" text: each letter breathes in a staggered wave. */
function WaveText({ text }: { text: string }) {
  return (
    <span className="inline-flex text-[#62646a]">
      {/* Real text for assistive tech — live regions announce text content, not aria-label. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        {Array.from(text).map((char, i) => (
          <motion.span
            key={`${char}-${i}`}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.05,
              ease: "easeInOut",
            }}
            className="inline-block whitespace-pre"
          >
            {char === " " ? "\u00A0" : char}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

function StatusNode({ state }: { state: "pending" | "running" | "done" }) {
  return (
    <span className="relative z-10 grid size-[20px] shrink-0 place-items-center rounded-full bg-white">
      <AnimatePresence mode="wait" initial={false}>
        {state === "done" ? (
          <motion.span
            key="done"
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className="grid size-[20px] place-items-center rounded-full bg-[#111] text-white"
          >
            <Check className="size-[12px]" strokeWidth={3} />
          </motion.span>
        ) : state === "running" ? (
          <motion.span
            key="running"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1, rotate: 360 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{
              rotate: { duration: 0.9, repeat: Infinity, ease: "linear" },
              default: { duration: 0.2, ease: EASE },
            }}
            className="block size-[16px] rounded-full border-[2px] border-[#d8dee9] border-t-[#1f2123]"
          />
        ) : (
          <motion.span
            key="pending"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="block size-[10px] rounded-full border-[1.5px] border-[#d8dee9]"
          />
        )}
      </AnimatePresence>
    </span>
  );
}

/** Compact 32×32 icon button, radius 8 squircle; focus shows on the stroke. */
function ReplayButton({
  onClick,
  replays,
}: {
  onClick: (e: React.MouseEvent) => void;
  replays: number;
}) {
  const {
    ref: replayRef,
    box: replayBox,
    style: replayStyle,
  } = useSquircle<HTMLButtonElement>(8);

  return (
    <motion.button
      ref={replayRef}
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      whileTap={{ scale: 0.94 }}
      transition={{
        opacity: { duration: 0.2, ease: EASE },
        scale: { type: "spring", stiffness: 420, damping: 30 },
      }}
      aria-label="Replay steps"
      title="Replay"
      style={{ ...replayStyle }}
      className="group relative grid size-[32px] shrink-0 cursor-pointer place-items-center bg-white text-[#62646a] outline-none transition-colors duration-200 hover:bg-[#f1f3f6] hover:text-[#1f2123]"
    >
      <SquircleStroke
        box={replayBox}
        radius={8}
        width={1.5}
        className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
      />
      <motion.span
        key={replays}
        initial={{ rotate: 0 }}
        animate={{ rotate: -360 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="grid"
      >
        <RotateCcw className="size-[16px]" strokeWidth={2} />
      </motion.span>
    </motion.button>
  );
}

/** Neutral citation chip: radius 6 squircle, badge fill, 22ms list stagger. */
function ResultChip({ label, index }: { label: string; index: number }) {
  const {
    ref: chipRef,
    style: chipStyle,
  } = useSquircle<HTMLSpanElement>(6);

  return (
    <motion.span
      ref={chipRef}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE, delay: 0.022 * index }}
      style={{ ...chipStyle }}
      className="flex h-[24px] items-center gap-[4px] bg-[#f1f3f6] pl-[4px] pr-[10px] text-[12px] font-medium leading-[16px] text-[#62646a]"
    >
      <span className="grid size-[16px] place-items-center rounded-full bg-white text-[11px] font-medium text-[#1f2123]">
        {label.charAt(0).toUpperCase()}
      </span>
      {label}
    </motion.span>
  );
}

export function AiToolCallCard({
  steps = DEFAULT_STEPS,
  runningLabel = "Researching your question",
  autoPlay = true,
  stepDuration = 1300,
  defaultOpen = true,
  onComplete,
  className,
}: AiToolCallCardProps) {
  const uid = useId();
  const list = steps.length > 0 ? steps : DEFAULT_STEPS;
  const [open, setOpen] = useState(defaultOpen);
  // Index of the step currently running; list.length means all done
  const [current, setCurrent] = useState(autoPlay ? 0 : list.length);
  const [elapsed, setElapsed] = useState(0);
  const [replays, setReplays] = useState(0);

  const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLDivElement>(16);
  const {
    ref: toggleRef,
    box: toggleBox,
    style: toggleStyle,
  } = useSquircle<HTMLButtonElement>(8);

  const running = current < list.length;

  // Follow the defaultOpen control without an effect
  const [syncedOpen, setSyncedOpen] = useState(defaultOpen);
  if (syncedOpen !== defaultOpen) {
    setSyncedOpen(defaultOpen);
    setOpen(defaultOpen);
  }

  // Advance through steps
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setCurrent((c) => c + 1), Math.max(400, stepDuration));
    return () => clearTimeout(t);
  }, [current, running, stepDuration]);

  // Fire onComplete only on the running → done transition
  const wasRunning = useRef(running);
  useEffect(() => {
    if (wasRunning.current && !running) onComplete?.();
    wasRunning.current = running;
  }, [running, onComplete]);

  // Elapsed timer while running
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const replay = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setReplays((r) => r + 1);
      setElapsed(0);
      setCurrent(0);
      setOpen(true);
    },
    []
  );

  const swap = {
    initial: { y: 12, opacity: 0, filter: "blur(5px)" },
    animate: { y: 0, opacity: 1, filter: "blur(0px)" },
    exit: { y: -12, opacity: 0, filter: "blur(5px)" },
    transition: { duration: 0.48, ease: EASE },
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={cardRef}
        style={{ ...cardStyle }}
        className={cn(
          "relative w-full max-w-[480px] overflow-hidden bg-white p-[16px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        <SquircleStroke box={cardBox} radius={16} className="stroke-[#d8dee9]" />

        {/* Header */}
        <div className="flex h-[32px] items-center gap-[4px]">
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={`${uid}-steps`}
            style={{ ...toggleStyle }}
            className={cn(
              "group relative -ml-[8px] flex h-[32px] min-w-0 flex-1 cursor-pointer items-center gap-[8px] px-[8px] text-left outline-none transition-colors duration-200 hover:bg-[#f1f3f6]",
              running && "-mr-[8px]"
            )}
          >
            <SquircleStroke
              box={toggleBox}
              radius={8}
              width={1.5}
              className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
            />
            <span className="relative flex h-[20px] min-w-0 items-center overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {running ? (
                  <motion.span
                    key="running"
                    {...swap}
                    className="flex min-w-0 text-[13px] font-medium leading-[19.5px] text-[#62646a]"
                  >
                    <WaveText text={runningLabel} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="done"
                    {...swap}
                    className="truncate text-[13px] font-medium leading-[19.5px] text-[#1f2123]"
                  >
                    Completed {list.length} steps
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="shrink-0 text-[11px] font-medium leading-[16px] tabular-nums text-[#62646a]">
              {elapsed}s
            </span>
            <motion.span
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="ml-auto grid shrink-0 text-[#62646a] transition-colors duration-200 group-hover:text-[#1f2123]"
            >
              <ChevronDown className="size-[16px]" strokeWidth={2.2} />
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {!running && <ReplayButton key="replay" onClick={replay} replays={replays} />}
          </AnimatePresence>
        </div>

        {/* Steps */}
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="steps"
              id={`${uid}-steps`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: EASE }}
              className="overflow-hidden"
            >
              <ol className="mt-[12px] border-t border-[#eef1f4] pt-[16px]">
                {list.map((step, i) => {
                  const state = i < current ? "done" : i === current ? "running" : "pending";
                  const Icon = KIND_ICON[step.kind];
                  const isLast = i === list.length - 1;
                  return (
                    <li
                      key={`${step.title}-${i}`}
                      className="relative flex gap-[12px] pb-[16px] last:pb-0"
                    >
                      {/* Rail segment to the next node; fills once this step is done */}
                      {!isLast && (
                        <span
                          aria-hidden
                          className="absolute bottom-0 left-[9.25px] top-[20px] w-[1.5px] bg-[#eef1f4]"
                        >
                          <motion.span
                            initial={false}
                            animate={{ scaleY: i < current ? 1 : 0 }}
                            transition={{ duration: 0.5, ease: EASE }}
                            style={{ transformOrigin: "top" }}
                            className="absolute inset-0 bg-[#1f2123]"
                          />
                        </span>
                      )}
                      <StatusNode state={state} />
                      <motion.div
                        animate={{ opacity: state === "pending" ? 0.45 : 1 }}
                        transition={{ duration: 0.24, ease: EASE }}
                        className="flex min-w-0 flex-1 flex-col gap-[2px]"
                      >
                        <span className="flex items-center gap-[8px] text-[13px] font-medium leading-[19.5px] text-[#1f2123]">
                          <Icon className="size-[14px] shrink-0 text-[#62646a]" strokeWidth={2} />
                          {step.title}
                        </span>
                        {step.detail && (
                          <span className="text-[12px] font-medium leading-[16px] text-[#62646a]">
                            {step.detail}
                          </span>
                        )}
                        <AnimatePresence initial={false}>
                          {state === "done" && step.results && step.results.length > 0 && (
                            <motion.span
                              key="results"
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.28, ease: EASE }}
                              className="flex flex-wrap gap-[4px] overflow-hidden pt-[8px]"
                            >
                              {step.results.map((r, ri) => (
                                <ResultChip key={r} label={r} index={ri} />
                              ))}
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    </li>
                  );
                })}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default AiToolCallCard;
