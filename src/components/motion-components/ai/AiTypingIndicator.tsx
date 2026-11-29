/**
 * AI Typing Indicator — the "assistant is working" moment.
 *
 * A solid ink avatar tile beside a 40px status chip with continuous iOS
 * corners (100% smoothing) and a 1px hairline stroke, in flat solid colours
 * with no shadow. Three styles share the chip: soft bouncing ink dots, a
 * per-letter opacity wave across the muted status label, or a small orbiting
 * ink spark. The status copy cycles through the stages a modern
 * assistant goes through (thinking → searching → writing) with a blur
 * cross-fade while the label slot springs to its new width, so the wait reads
 * as progress rather than a stall. An elapsed counter sits on the right.
 */
"use client";

import React, { useEffect, useLayoutEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Sparkles } from "lucide-react";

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

export type AiTypingIndicatorVariant = "dots" | "wave" | "orbit";

export interface AiTypingIndicatorProps {
  /** Visual style of the working state. */
  variant?: AiTypingIndicatorVariant;
  /** Status lines cycled while working. */
  labels?: string[];
  /** Cycle through labels automatically. */
  cycle?: boolean;
  /** Milliseconds each label stays on screen. */
  interval?: number;
  /** Show the assistant avatar on the left. */
  showAvatar?: boolean;
  className?: string;
}

const DEFAULT_LABELS = [
  "Thinking",
  "Searching 12 sources",
  "Reading the docs",
  "Writing a reply",
];

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 30 } as const;
const LABEL_CLASS = "whitespace-nowrap text-[13px] font-medium leading-[19.5px]";

function Dots() {
  return (
    <span aria-hidden className="flex h-[16px] items-center gap-[4px]">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
          transition={{
            duration: 1.05,
            repeat: Infinity,
            delay: i * 0.15,
            ease: [0.45, 0, 0.55, 1],
          }}
          className="size-[6px] rounded-full bg-[#1f2123]"
        />
      ))}
    </span>
  );
}

function Orbit() {
  return (
    <span aria-hidden className="relative grid size-[16px] place-items-center">
      <motion.span
        animate={{ rotate: 360 }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0"
      >
        <span className="absolute left-1/2 top-0 size-[4px] -translate-x-1/2 rounded-full bg-[#1f2123]" />
      </motion.span>
      <motion.span
        animate={{ scale: [0.85, 1, 0.85] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="size-[8px] rounded-full border-[1.5px] border-[#1f2123]"
      />
    </span>
  );
}

/** Solid-colour "thinking" text: each letter breathes in a staggered wave. */
function WaveText({ text }: { text: string }) {
  return (
    <span className="truncate text-[#62646a]">
      {/* Real text for assistive tech — live regions announce text content, not aria-label. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {Array.from(text).map((char, i) => (
          <motion.span
            key={`${char}-${i}`}
            animate={{ opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.05, ease: "easeInOut" }}
            className="whitespace-pre"
          >
            {char}
          </motion.span>
        ))}
      </span>
    </span>
  );
}

/** Tracks the natural width of a (hidden) measuring element. */
function useMeasuredWidth<T extends HTMLElement>() {
  const [node, setNode] = useState<T | null>(null);
  const [width, setWidth] = useState(0);

  useIsomorphicLayoutEffect(() => {
    if (!node) return;
    const measure = () => setWidth(Math.ceil(node.offsetWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node]);

  return { ref: setNode, width };
}

export function AiTypingIndicator({
  variant = "wave",
  labels = DEFAULT_LABELS,
  cycle = true,
  interval = 2200,
  showAvatar = true,
  className,
}: AiTypingIndicatorProps) {
  const safeLabels = labels.length > 0 ? labels : DEFAULT_LABELS;
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const { ref: avatarRef, style: avatarStyle } = useSquircle<HTMLSpanElement>(8);
  const { ref: chipRef, box: chipBox, style: chipStyle } = useSquircle<HTMLDivElement>(10);
  const { ref: measureRef, width: labelWidth } = useMeasuredWidth<HTMLSpanElement>();

  useEffect(() => {
    if (!cycle || safeLabels.length < 2) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % safeLabels.length),
      Math.max(900, interval)
    );
    return () => clearInterval(t);
  }, [cycle, interval, safeLabels.length]);

  useEffect(() => {
    const t = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const label = safeLabels[index % safeLabels.length];
  const isWave = variant === "wave";
  const shownText = isWave ? label : `${label}…`;

  return (
    <MotionConfig reducedMotion="user">
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex w-full max-w-[420px] items-center gap-[8px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {showAvatar && (
          <span
            ref={avatarRef}
            aria-hidden
            style={avatarStyle}
            className="grid size-[28px] shrink-0 place-items-center bg-[#111] text-white"
          >
            <motion.span
              animate={{ opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
              className="grid place-items-center"
            >
              <Sparkles className="size-[14px]" strokeWidth={2} />
            </motion.span>
          </span>
        )}

        <div
          ref={chipRef}
          style={chipStyle}
          className="relative flex h-[40px] items-center gap-[8px] bg-white px-[16px]"
        >
          <SquircleStroke box={chipBox} radius={10} className="stroke-[#d8dee9]" />

          {variant === "dots" && <Dots />}
          {variant === "orbit" && <Orbit />}

          {/* Invisible twin of the current label — drives the width spring. */}
          <span
            ref={measureRef}
            aria-hidden
            className={cn(LABEL_CLASS, "pointer-events-none invisible absolute left-0 top-0")}
          >
            {shownText}
          </span>

          <motion.span
            initial={false}
            animate={labelWidth > 0 ? { width: labelWidth } : undefined}
            transition={SPRING}
            className="relative flex h-[20px] items-center overflow-hidden"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={label}
                initial={{ y: 12, opacity: 0, filter: "blur(5px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: -12, opacity: 0, filter: "blur(5px)" }}
                transition={{ duration: 0.48, ease: EASE }}
                className={LABEL_CLASS}
              >
                {isWave ? (
                  <WaveText text={label} />
                ) : (
                  <span className="text-[#62646a]">{shownText}</span>
                )}
              </motion.span>
            </AnimatePresence>
          </motion.span>

          <span
            aria-hidden
            className="text-[11px] font-medium leading-[16px] tabular-nums text-[#62646a]"
          >
            {elapsed}s
          </span>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AiTypingIndicator;
