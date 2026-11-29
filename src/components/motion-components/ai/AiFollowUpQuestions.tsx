/**
 * AI Follow-up Questions — the "Related" list under an answer.
 *
 * Built like the Plugins Menu rows: 40px rows with 10px 16px padding, a
 * 10px squircle (100% corner smoothing) and 2px between rows. Rows fade and
 * rise in on mount with a short stagger. On mouse hover or keyboard focus
 * each row fades in its own soft
 * ink wash, the question darkens and nudges right, and the plus turns into
 * an arrow. Picking a question dims its siblings, swaps the icon for a small
 * spinner while it is "asked", then confirms with a check before the list
 * settles back. Solid colours only.
 */
"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight, Check, Layers, Plus } from "lucide-react";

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

export interface AiFollowUpQuestionsProps {
  questions?: string[];
  title?: string;
  onSelect?: (question: string, index: number) => void;
  className?: string;
}

const DEFAULT_QUESTIONS = [
  "How do I pick spring stiffness and damping values?",
  "When should an animation be skipped entirely?",
  "What's the difference between ease-out and a spring?",
  "How long should a hover transition last?",
];

type RowState = "idle" | "asking" | "done";

const EASE = [0.22, 1, 0.36, 1] as const;
const ROW_RADIUS = 10;

function Spinner() {
  return (
    <motion.span
      aria-hidden
      animate={{ rotate: 360 }}
      transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
      className="block size-[16px] rounded-full border-[2px] border-[#d8dee9] border-t-[#1f2123]"
    />
  );
}

interface FollowUpRowProps {
  question: string;
  index: number;
  isHovered: boolean;
  rowState: RowState;
  dimmed: boolean;
  disabled: boolean;
  onPick: (index: number) => void;
  onHover: (index: number | null) => void;
}

function FollowUpRow({
  question,
  index,
  isHovered,
  rowState,
  dimmed,
  disabled,
  onPick,
  onHover,
}: FollowUpRowProps) {
  const { ref: rowRef, box: rowBox, style: rowStyle } =
    useSquircle<HTMLButtonElement>(ROW_RADIUS);
  const active = isHovered || rowState !== "idle";
  // The entrance staggers opacity and rise together (22ms per row, like the
  // Plugins Menu). After that, pick dimming is a plain 0.22s fade with no delay.
  const [entered, setEntered] = useState(false);
  const stagger = index * 0.022;

  return (
    <motion.li
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: dimmed ? 0.4 : 1, y: 0 }}
      onAnimationComplete={() => {
        if (!entered) setEntered(true);
      }}
      transition={
        entered
          ? { opacity: { duration: 0.22, ease: EASE }, y: { duration: 0.22, ease: EASE } }
          : {
              opacity: { duration: 0.16, delay: stagger, ease: "easeOut" },
              y: { duration: 0.22, delay: stagger, ease: EASE },
            }
      }
    >
      <button
        ref={rowRef}
        type="button"
        disabled={disabled}
        onClick={() => onPick(index)}
        // Hover comes only from a real mouse, so a touch tap leaves no sticky wash.
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") onHover(index);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") onHover(null);
        }}
        // Keyboard focus shows the same state; a focus from a tap does not.
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) onHover(index);
        }}
        onBlur={() => onHover(null)}
        style={rowStyle}
        className={cn(
          "group relative isolate flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-[12px] px-[16px] py-[10px] text-left outline-none",
          "disabled:cursor-default"
        )}
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: active ? 1 : 0 }}
          transition={{ duration: active ? 0.16 : 0.22, ease: EASE }}
          className="pointer-events-none absolute inset-0 -z-10 bg-[#1f2123]/[0.08]"
        />

        <motion.span
          animate={{ x: isHovered ? 2 : 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className={cn(
            "relative text-[16px] font-medium leading-[1.2] transition-colors duration-200",
            active ? "text-[#1f2123]" : "text-[#505253]"
          )}
        >
          {question}
        </motion.span>

        <span className="relative grid size-[20px] shrink-0 place-items-center text-[#62646a]">
          <AnimatePresence mode="wait" initial={false}>
            {rowState === "asking" ? (
              <motion.span
                key="asking"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.16, ease: EASE }}
              >
                <Spinner />
              </motion.span>
            ) : rowState === "done" ? (
              <motion.span
                key="done"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="grid size-[20px] place-items-center rounded-full bg-[#111] text-white"
              >
                <Check className="size-[12px]" strokeWidth={3} />
              </motion.span>
            ) : isHovered ? (
              <motion.span
                key="arrow"
                initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <ArrowRight className="size-[16px] text-[#1f2123]" strokeWidth={2.2} />
              </motion.span>
            ) : (
              <motion.span
                key="plus"
                initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
              >
                <Plus className="size-[16px]" strokeWidth={2.2} />
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        <SquircleStroke
          box={rowBox}
          radius={ROW_RADIUS}
          width={1.5}
          className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
        />
      </button>
    </motion.li>
  );
}

export function AiFollowUpQuestions({
  questions = DEFAULT_QUESTIONS,
  title = "Related",
  onSelect,
  className,
}: AiFollowUpQuestionsProps) {
  const list = questions.length > 0 ? questions : DEFAULT_QUESTIONS;
  const [hovered, setHovered] = useState<number | null>(null);
  const [picked, setPicked] = useState<{ index: number; state: RowState } | null>(null);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const pick = (index: number) => {
    if (picked) return;
    onSelect?.(list[index], index);
    setPicked({ index, state: "asking" });
    timers.current.push(
      setTimeout(() => setPicked({ index, state: "done" }), 1100),
      setTimeout(() => setPicked(null), 2300)
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-[500px] flex-col font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        <div className="mb-[4px] flex h-[24px] items-center gap-[8px] px-[16px]">
          <Layers className="size-[16px] text-[#62646a]" strokeWidth={2} aria-hidden />
          <span className="text-[13px] font-medium leading-[19.5px] text-[#1f2123]">{title}</span>
        </div>

        <ul className="flex flex-col gap-[2px]">
          {list.map((question, i) => (
            <FollowUpRow
              key={question}
              question={question}
              index={i}
              isHovered={hovered === i && !picked}
              rowState={picked?.index === i ? picked.state : "idle"}
              dimmed={picked !== null && picked.index !== i}
              disabled={picked !== null}
              onPick={pick}
              onHover={setHovered}
            />
          ))}
        </ul>
      </div>
    </MotionConfig>
  );
}

export default AiFollowUpQuestions;
