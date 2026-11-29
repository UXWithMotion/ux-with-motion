/**
 * AI Source Citations — answer-engine sources, Perplexity style.
 *
 * A row of white source tiles (8px iOS-squircle corners, 1px #d8dee9 hairline
 * stroke, no shadow) under a stacked favicon summary, followed by an answer
 * paragraph with inline numbered citation chips (6px squircles). The two are
 * linked both ways: hovering a citation lifts its source tile and darkens its
 * stroke, hovering a tile lights up every chip that cites it. The neutral
 * "+N more" tile expands the row into a full grid with a staggered fade-up
 * reveal; tiles glide to their new grid slots with a position-only spring.
 */
"use client";

import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { ChevronUp, Globe } from "lucide-react";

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

export interface AiSource {
  title: string;
  domain: string;
  url?: string;
  /** Tile colour used for the generated favicon. */
  color?: string;
}

export interface AiAnswerSegment {
  text: string;
  /** 1-based source numbers cited after this segment. */
  cite?: number[];
}

export interface AiSourceCitationsProps {
  sources?: AiSource[];
  answer?: AiAnswerSegment[];
  /** How many cards show before the "+N more" tile. */
  visibleCount?: number;
  /** Show the answer paragraph with inline citations. */
  showAnswer?: boolean;
  /** Start with every source expanded. */
  defaultExpanded?: boolean;
  onSourceClick?: (source: AiSource, index: number) => void;
  className?: string;
}

const DEFAULT_SOURCES: AiSource[] = [
  { title: "Spring physics for interface motion", domain: "motion.dev", color: "#1f2123" },
  { title: "Designing calm loading states", domain: "nngroup.com", color: "#1566e5" },
  { title: "Reduced motion and accessibility", domain: "web.dev", color: "#00963d" },
  { title: "Easing curves explained", domain: "easings.net", color: "#db7100" },
  { title: "The cost of decorative animation", domain: "smashingmagazine.com", color: "#cc0615" },
  { title: "Micro-interactions in practice", domain: "uxdesign.cc", color: "#6911ee" },
];

const DEFAULT_ANSWER: AiAnswerSegment[] = [
  { text: "Good interface motion settles on a spring rather than a fixed-duration curve,", cite: [1, 4] },
  { text: " keeps loading feedback quiet and continuous,", cite: [2] },
  { text: " and always respects the user's reduced-motion preference.", cite: [3] },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const SPRING = { type: "spring", stiffness: 420, damping: 30 } as const;

/** Where the current highlight came from: a hovered tile or a hovered chip. */
type ActiveOrigin = "card" | "cite";
type ActiveState = { index: number; origin: ActiveOrigin } | null;

function Favicon({ source, size = 16 }: { source: AiSource; size?: number }) {
  const letter = source.domain.replace(/^www\./, "").charAt(0).toUpperCase();
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full font-semibold text-white ring-2 ring-white"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.55),
        backgroundColor: source.color ?? "#62646a",
      }}
    >
      {letter || <Globe className="size-[60%]" />}
    </span>
  );
}

// ─── Source tile ────────────────────────────────────────────────────────────

const TILE_RADIUS = 8;

function SourceCard({
  source,
  index,
  hovered,
  linked,
  delay,
  onActivate,
  onDeactivate,
  onSelect,
}: {
  source: AiSource;
  index: number;
  /** The pointer / focus is on this tile. */
  hovered: boolean;
  /** A citation chip pointing at this tile is hovered. */
  linked: boolean;
  delay: number;
  onActivate: (index: number) => void;
  onDeactivate: () => void;
  onSelect: (source: AiSource, index: number) => void;
}) {
  const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLAnchorElement>(TILE_RADIUS);

  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: linked ? -2 : 0 }}
      exit={{ opacity: 0, y: 6, transition: { duration: 0.16, ease: EASE } }}
      transition={{
        opacity: { duration: 0.22, delay, ease: EASE },
        y: { duration: 0.22, ease: EASE },
        layout: SPRING,
      }}
    >
      <motion.a
        ref={cardRef}
        href={source.url ?? "#"}
        onClick={(e) => {
          if (!source.url) e.preventDefault();
          onSelect(source, index);
        }}
        onMouseEnter={() => onActivate(index)}
        onMouseLeave={onDeactivate}
        onFocus={() => onActivate(index)}
        onBlur={onDeactivate}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        style={cardStyle}
        className={cn(
          "group relative flex h-[88px] flex-col justify-between gap-[8px] p-[12px] outline-none transition-colors",
          linked || hovered ? "bg-[#f7f9fb] duration-[160ms]" : "bg-white duration-[220ms]"
        )}
      >
        <SquircleStroke
          box={cardBox}
          radius={TILE_RADIUS}
          className={cn(
            linked ? "stroke-[#1f2123]" : hovered ? "stroke-[#b0b7c3]" : "stroke-[#d8dee9]"
          )}
        />
        <SquircleStroke
          box={cardBox}
          radius={TILE_RADIUS}
          width={2}
          className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
        />
        <span className="line-clamp-2 text-[13px] font-medium leading-[19.5px] text-[#1f2123]">
          {source.title}
        </span>
        <span className="flex min-w-0 items-center gap-[8px]">
          <Favicon source={source} size={16} />
          <span className="truncate text-[12px] font-medium leading-[16px] text-[#62646a]">
            {source.domain}
          </span>
          <span className="ml-auto shrink-0 text-[11px] font-medium tabular-nums text-[#62646a]">
            {index + 1}
          </span>
        </span>
      </motion.a>
    </motion.li>
  );
}

// ─── "+N more" / "Show less" tile ───────────────────────────────────────────

const swap = {
  initial: { y: 12, opacity: 0, filter: "blur(5px)" },
  animate: { y: 0, opacity: 1, filter: "blur(0px)" },
  exit: { y: -12, opacity: 0, filter: "blur(5px)" },
  transition: { duration: 0.48, ease: EASE },
};

function MoreTile({
  expanded,
  hiddenCount,
  total,
  preview,
  onToggle,
}: {
  expanded: boolean;
  hiddenCount: number;
  total: number;
  preview: AiSource[];
  onToggle: () => void;
}) {
  const { ref: tileRef, box: tileBox, style: tileStyle } = useSquircle<HTMLButtonElement>(TILE_RADIUS);

  return (
    <motion.li layout="position" transition={{ layout: SPRING }}>
      <motion.button
        ref={tileRef}
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        style={tileStyle}
        className="group relative flex h-[88px] w-full cursor-pointer flex-col justify-between gap-[8px] overflow-hidden bg-[#f5f6f7] p-[12px] text-left outline-none transition-colors duration-[220ms] hover:bg-[#f1f3f6] hover:duration-[160ms]"
      >
        <SquircleStroke
          box={tileBox}
          radius={TILE_RADIUS}
          className="stroke-[#d8dee9] group-hover:stroke-[#b0b7c3]"
        />
        <SquircleStroke
          box={tileBox}
          radius={TILE_RADIUS}
          width={2}
          className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
        />
        <AnimatePresence mode="popLayout" initial={false}>
          {expanded ? (
            <motion.span
              key="less"
              {...swap}
              className="flex items-center gap-[4px] text-[13px] font-medium leading-[19.5px] text-[#1f2123]"
            >
              <ChevronUp className="size-[16px]" strokeWidth={2} />
              Show less
            </motion.span>
          ) : (
            <motion.span key="more" {...swap} className="flex h-[19.5px] items-center">
              {preview.map((s, i) => (
                <span key={s.domain} className={i === 0 ? "" : "-ml-[4px]"}>
                  <Favicon source={s} size={16} />
                </span>
              ))}
            </motion.span>
          )}
        </AnimatePresence>
        <span className="text-[12px] font-medium leading-[16px] text-[#62646a]">
          {expanded ? `${total} sources` : `+${hiddenCount} more`}
        </span>
      </motion.button>
    </motion.li>
  );
}

// ─── Inline citation chip ───────────────────────────────────────────────────

const CHIP_RADIUS = 6;

function CitationChip({
  n,
  lit,
  label,
  onEnter,
  onLeave,
  onFocusChip,
  onClick,
}: {
  n: number;
  lit: boolean;
  label: string;
  onEnter: () => void;
  onLeave: () => void;
  onFocusChip: () => void;
  onClick: () => void;
}) {
  const { ref: chipRef, box: chipBox, style: chipStyle } = useSquircle<HTMLButtonElement>(CHIP_RADIUS);

  return (
    <motion.button
      ref={chipRef}
      type="button"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onFocusChip}
      onBlur={onLeave}
      onClick={onClick}
      aria-label={label}
      animate={{ scale: lit ? 1.08 : 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      style={chipStyle}
      className={cn(
        "group relative mx-[2px] inline-grid h-[20px] min-w-[20px] cursor-pointer place-items-center px-[4px] align-middle text-[11px] font-medium leading-none tabular-nums outline-none transition-colors duration-200",
        lit ? "bg-[#1f2123] text-white" : "bg-[#f1f3f6] text-[#62646a]"
      )}
    >
      <SquircleStroke
        box={chipBox}
        radius={CHIP_RADIUS}
        width={1.5}
        className={cn(
          "stroke-transparent",
          lit ? "group-focus-visible:stroke-white" : "group-focus-visible:stroke-[#1f2123]"
        )}
      />
      <span className="relative z-[2]">{n}</span>
    </motion.button>
  );
}

// ─── Component ──────────────────────────────────────────────────────────────

export function AiSourceCitations({
  sources = DEFAULT_SOURCES,
  answer = DEFAULT_ANSWER,
  visibleCount = 3,
  showAnswer = true,
  defaultExpanded = false,
  onSourceClick,
  className,
}: AiSourceCitationsProps) {
  const list = sources.length > 0 ? sources : DEFAULT_SOURCES;
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [active, setActive] = useState<ActiveState>(null);
  const activeSource = active?.index ?? null;

  const visible = Math.max(1, Math.min(visibleCount, list.length));
  const hiddenCount = list.length - visible;
  const shown = expanded ? list : list.slice(0, visible);

  const summaryFavicons = useMemo(() => list.slice(0, 4), [list]);

  const clearActive = () => setActive(null);
  const selectSource = (source: AiSource, index: number) => onSourceClick?.(source, index);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-[540px] flex-col gap-[16px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-[8px]">
          <span className="flex items-center">
            {summaryFavicons.map((s, i) => (
              <motion.span
                key={s.domain}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.022, duration: 0.22, ease: EASE }}
                className={i === 0 ? "" : "-ml-[8px]"}
              >
                <Favicon source={s} size={20} />
              </motion.span>
            ))}
          </span>
          <span className="text-[13px] font-medium leading-[19.5px] text-[#1f2123]">Sources</span>
          <span className="text-[12px] font-medium leading-[16px] text-[#62646a]">· {list.length}</span>
        </div>

        {/* Source tiles */}
        <LayoutGroup>
          <ul
            className={cn(
              "grid gap-[8px]",
              expanded ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
            )}
          >
            <AnimatePresence initial={false}>
              {shown.map((source, i) => (
                <SourceCard
                  key={source.domain + source.title}
                  source={source}
                  index={i}
                  hovered={active?.index === i && active.origin === "card"}
                  linked={active?.index === i && active.origin === "cite"}
                  delay={expanded && i >= visible ? (i - visible) * 0.022 : 0}
                  onActivate={(index) => setActive({ index, origin: "card" })}
                  onDeactivate={clearActive}
                  onSelect={selectSource}
                />
              ))}

              {hiddenCount > 0 && (
                <MoreTile
                  key="more-tile"
                  expanded={expanded}
                  hiddenCount={hiddenCount}
                  total={list.length}
                  preview={list.slice(visible, visible + 3)}
                  onToggle={() => setExpanded((e) => !e)}
                />
              )}
            </AnimatePresence>
          </ul>
        </LayoutGroup>

        {/* Answer with inline citations */}
        {showAnswer && answer.length > 0 && (
          <p className="text-[15px] font-normal leading-[1.6] text-[#1f2123]">
            {answer.map((segment, si) => (
              <React.Fragment key={si}>
                {segment.text}
                {segment.cite?.map((n) => {
                  const idx = n - 1;
                  return (
                    <CitationChip
                      key={`${si}-${n}`}
                      n={n}
                      lit={activeSource === idx}
                      label={`Source ${n}: ${list[idx]?.title ?? ""}`}
                      onEnter={() => {
                        if (!expanded && idx >= visible) setExpanded(true);
                        setActive({ index: idx, origin: "cite" });
                      }}
                      onLeave={clearActive}
                      onFocusChip={() => setActive({ index: idx, origin: "cite" })}
                      onClick={() => list[idx] && onSourceClick?.(list[idx], idx)}
                    />
                  );
                })}
              </React.Fragment>
            ))}
          </p>
        )}
      </div>
    </MotionConfig>
  );
}

export default AiSourceCitations;
