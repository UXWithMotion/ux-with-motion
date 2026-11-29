/**
 * AI Prompt Suggestions — the empty state of a new chat.
 *
 * A segmented topic control whose white indicator slides between tabs,
 * and a grid of starter cards that swap with a staggered fade when the topic
 * changes. Cards are white 16px surfaces with a hairline stroke that darkens
 * on hover and turns ink on press; their neutral icon tile tilts and an arrow
 * slides in from the corner. Every corner uses iOS continuous (100% smoothed)
 * squircle geometry, and all colour is solid.
 */
"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Code2,
  Compass,
  GraduationCap,
  Lightbulb,
  Mail,
  PenLine,
  Plane,
  Terminal,
  Wand2,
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

// ─── Data ────────────────────────────────────────────────────────────────────

export type AiSuggestionTopic = "write" | "learn" | "code" | "plan";

export interface AiPromptSuggestion {
  title: string;
  subtitle: string;
  prompt: string;
}

export interface AiPromptSuggestionsProps {
  /** Topic selected on mount. */
  defaultTopic?: AiSuggestionTopic;
  onSelect?: (prompt: string, topic: AiSuggestionTopic) => void;
  className?: string;
}

const TOPICS: { id: AiSuggestionTopic; label: string; icon: LucideIcon }[] = [
  { id: "write", label: "Write", icon: PenLine },
  { id: "learn", label: "Learn", icon: GraduationCap },
  { id: "code", label: "Code", icon: Code2 },
  { id: "plan", label: "Plan", icon: Compass },
];

type SuggestionCardData = AiPromptSuggestion & { icon: LucideIcon };

const SUGGESTIONS: Record<AiSuggestionTopic, SuggestionCardData[]> = {
  write: [
    { title: "Draft a launch email", subtitle: "Warm, short, one clear CTA", prompt: "Draft a launch email for our new component library.", icon: Mail },
    { title: "Tighten this paragraph", subtitle: "Keep the voice, cut 30%", prompt: "Tighten this paragraph without changing the voice.", icon: Wand2 },
    { title: "Name a side project", subtitle: "Ten short, ownable names", prompt: "Suggest ten short names for a motion design side project.", icon: Lightbulb },
    { title: "Write release notes", subtitle: "From a list of commits", prompt: "Turn these commits into friendly release notes.", icon: PenLine },
  ],
  learn: [
    { title: "Explain springs simply", subtitle: "Stiffness, damping, mass", prompt: "Explain spring animation physics like I'm a designer.", icon: GraduationCap },
    { title: "Compare two frameworks", subtitle: "Trade-offs in a table", prompt: "Compare Next.js and Remix in a short table.", icon: BarChart3 },
    { title: "Quiz me on CSS grid", subtitle: "Five questions, rising difficulty", prompt: "Quiz me on CSS grid with five questions.", icon: Lightbulb },
    { title: "Summarize a paper", subtitle: "Key claims and caveats", prompt: "Summarize this paper's key claims and caveats.", icon: PenLine },
  ],
  code: [
    { title: "Debug a React effect", subtitle: "Why does it run twice?", prompt: "Why does my React effect run twice in development?", icon: Terminal },
    { title: "Write a SQL query", subtitle: "Top users by weekly activity", prompt: "Write a SQL query for top users by weekly activity.", icon: Code2 },
    { title: "Add types to this file", subtitle: "Strict TypeScript, no any", prompt: "Add strict TypeScript types to this file.", icon: Wand2 },
    { title: "Review my pull request", subtitle: "Bugs first, style last", prompt: "Review this pull request for bugs first.", icon: Lightbulb },
  ],
  plan: [
    { title: "Plan a slow weekend", subtitle: "Kyoto, two days, no rush", prompt: "Plan a slow two-day weekend in Kyoto.", icon: Plane },
    { title: "Map out a sprint", subtitle: "Goals, risks, owners", prompt: "Help me map out a two-week sprint.", icon: Compass },
    { title: "Build a study routine", subtitle: "Thirty minutes a day", prompt: "Build me a 30-minute daily study routine.", icon: GraduationCap },
    { title: "Budget a small launch", subtitle: "Where every dollar goes", prompt: "Budget a small product launch for me.", icon: BarChart3 },
  ],
};

// ─── Tokens ──────────────────────────────────────────────────────────────────

const EASE = [0.22, 1, 0.36, 1] as const;
const SHAPE_SPRING = { type: "spring" as const, stiffness: 420, damping: 30 };
const POP_SPRING = { type: "spring" as const, stiffness: 500, damping: 30 };

const CARD_RADIUS = 16;
// Track is an outer surface (16); tabs + indicator use the row radius (10)
const TRACK_RADIUS = 16;
const TAB_RADIUS = 10;
const TILE_RADIUS = 8;

// ─── Segmented topic control ─────────────────────────────────────────────────

type IndicatorRect = { x: number; y: number; w: number; h: number };

function TopicIndicator({ rect }: { rect: IndicatorRect }) {
  const { ref: pillRef, style: pillStyle } = useSquircle<HTMLSpanElement>(TAB_RADIUS);
  return (
    <motion.span
      ref={pillRef}
      aria-hidden
      initial={false}
      animate={{ x: rect.x, y: rect.y, width: rect.w, height: rect.h }}
      transition={SHAPE_SPRING}
      style={pillStyle}
      className="pointer-events-none absolute left-0 top-0 z-0 bg-white"
    />
  );
}

function TopicTab({
  id,
  label,
  icon: Icon,
  active,
  tabId,
  panelId,
  onSelect,
  onKeyDown,
}: {
  id: AiSuggestionTopic;
  label: string;
  icon: LucideIcon;
  active: boolean;
  tabId: string;
  panelId: string;
  onSelect: (id: AiSuggestionTopic) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const { ref: tabRef, box: tabBox, style: tabStyle } = useSquircle<HTMLButtonElement>(TAB_RADIUS);
  return (
    <button
      ref={tabRef}
      id={tabId}
      type="button"
      role="tab"
      data-topic={id}
      aria-selected={active}
      aria-controls={panelId}
      tabIndex={active ? 0 : -1}
      onClick={() => onSelect(id)}
      onKeyDown={onKeyDown}
      style={tabStyle}
      className={cn(
        "group relative z-[1] flex h-[32px] shrink-0 cursor-pointer items-center gap-[8px] px-[12px] text-[13px] font-medium leading-[19.5px] outline-none transition-colors duration-200",
        active ? "text-[#1f2123]" : "text-[#62646a] hover:bg-[#1f2123]/[0.08] hover:text-[#1f2123]"
      )}
    >
      <Icon className="size-[14px]" strokeWidth={2} aria-hidden />
      <span>{label}</span>
      <SquircleStroke
        box={tabBox}
        radius={TAB_RADIUS}
        width={1.5}
        className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
      />
    </button>
  );
}

// ─── Suggestion card ─────────────────────────────────────────────────────────

function SuggestionCard({
  card,
  index,
  isPressed,
  onChoose,
}: {
  card: SuggestionCardData;
  index: number;
  isPressed: boolean;
  onChoose: (prompt: string) => void;
}) {
  const { ref: cardRef, box: cardBox, style: cardStyle } = useSquircle<HTMLButtonElement>(CARD_RADIUS);
  const { ref: tileRef, style: tileStyle } = useSquircle<HTMLSpanElement>(TILE_RADIUS);
  const Icon = card.icon;

  return (
    <motion.li
      className="min-w-0"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.16, ease: EASE } }}
      transition={{ duration: 0.22, delay: index * 0.022, ease: EASE }}
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onChoose(card.prompt)}
        initial="rest"
        animate={isPressed ? "pressed" : "rest"}
        whileHover="hover"
        whileFocus="hover"
        whileTap="pressed"
        variants={{
          rest: { y: 0, scale: 1 },
          hover: { y: -2, scale: 1 },
          pressed: { y: 0, scale: 0.98 },
        }}
        transition={SHAPE_SPRING}
        style={cardStyle}
        className="group relative flex w-full cursor-pointer flex-col gap-[12px] bg-white p-[16px] text-left outline-none"
      >
        <span className="flex w-full items-start justify-between gap-[12px]">
          <motion.span
            ref={tileRef}
            aria-hidden
            variants={{
              rest: { rotate: 0, scale: 1 },
              hover: { rotate: -8, scale: 1.06 },
              pressed: { rotate: 0, scale: 0.94 },
            }}
            transition={POP_SPRING}
            style={tileStyle}
            className="grid size-[36px] shrink-0 place-items-center bg-[#f5f6f7] text-[#1f2123]"
          >
            <Icon className="size-[16px]" strokeWidth={2} />
          </motion.span>
          <motion.span
            aria-hidden
            variants={{
              rest: { opacity: 0, x: -4, y: 4 },
              hover: { opacity: 1, x: 0, y: 0 },
              pressed: { opacity: 1, x: 2, y: -2 },
            }}
            transition={{ duration: 0.2, ease: EASE }}
            className="shrink-0 text-[#1f2123]"
          >
            <ArrowUpRight className="size-[16px]" strokeWidth={2.2} />
          </motion.span>
        </span>
        <span className="flex w-full min-w-0 flex-col gap-[4px]">
          <span className="truncate text-[16px] font-medium leading-[1.2] text-[#1f2123]">
            {card.title}
          </span>
          <span className="truncate text-[12px] font-medium leading-[16px] text-[#62646a]">
            {card.subtitle}
          </span>
        </span>
        <SquircleStroke
          box={cardBox}
          radius={CARD_RADIUS}
          className={cn(
            isPressed
              ? "stroke-[#1f2123]"
              : "stroke-[#d8dee9] group-hover:stroke-[#b0b7c3] group-active:stroke-[#1f2123]"
          )}
        />
        <SquircleStroke
          box={cardBox}
          radius={CARD_RADIUS}
          width={2}
          className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
        />
      </motion.button>
    </motion.li>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function AiPromptSuggestions({
  defaultTopic = "write",
  onSelect,
  className,
}: AiPromptSuggestionsProps) {
  const uid = useId();
  const panelId = `${uid}-panel`;
  const [topic, setTopic] = useState<AiSuggestionTopic>(defaultTopic);
  const [pressed, setPressed] = useState<string | null>(null);

  const cards = SUGGESTIONS[topic];

  const choose = (prompt: string) => {
    setPressed(prompt);
    onSelect?.(prompt, topic);
    setTimeout(() => setPressed(null), 420);
  };

  // The track is squircle-clipped and also measured, so its ref is merged
  const { ref: trackSquircleRef, style: trackStyle } = useSquircle<HTMLDivElement>(TRACK_RADIUS);
  const [trackNode, setTrackNode] = useState<HTMLDivElement | null>(null);
  const trackRef = useCallback(
    (node: HTMLDivElement | null) => {
      trackSquircleRef(node);
      setTrackNode(node);
    },
    [trackSquircleRef]
  );

  // The indicator slides on explicit x / y / width (measured from the active
  // tab) instead of a layoutId size animation, which would scale its clip-path
  const [indicator, setIndicator] = useState<IndicatorRect | null>(null);
  useIsomorphicLayoutEffect(() => {
    if (!trackNode) return;
    let live = true;
    const measure = () => {
      if (!live) return;
      const tab = trackNode.querySelector<HTMLElement>(`[data-topic="${topic}"]`);
      if (!tab) return;
      const next = { x: tab.offsetLeft, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight };
      setIndicator((prev) =>
        prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h
          ? prev
          : next
      );
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(trackNode);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [trackNode, topic]);

  const onTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const index = TOPICS.findIndex((t) => t.id === topic);
    let next = -1;
    if (e.key === "ArrowRight") next = (index + 1) % TOPICS.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + TOPICS.length) % TOPICS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TOPICS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = TOPICS[next].id;
    setTopic(id);
    trackNode?.querySelector<HTMLElement>(`[data-topic="${id}"]`)?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "flex w-full max-w-[500px] flex-col items-center gap-[16px] font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        {/* Topic segmented control */}
        <div
          ref={trackRef}
          role="tablist"
          aria-label="Suggestion topics"
          style={trackStyle}
          className="relative flex max-w-full flex-wrap justify-center gap-[4px] bg-[#f1f3f6] p-[4px]"
        >
          {indicator && <TopicIndicator rect={indicator} />}
          {TOPICS.map(({ id, label, icon }) => (
            <TopicTab
              key={id}
              id={id}
              label={label}
              icon={icon}
              active={id === topic}
              tabId={`${uid}-tab-${id}`}
              panelId={panelId}
              onSelect={setTopic}
              onKeyDown={onTabKeyDown}
            />
          ))}
        </div>

        {/* Suggestion cards */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${topic}`}
          className="relative w-full"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.ul
              key={topic}
              className="grid w-full grid-cols-1 gap-[8px] sm:grid-cols-2"
            >
              {cards.map((card, i) => (
                <SuggestionCard
                  key={card.title}
                  card={card}
                  index={i}
                  isPressed={pressed === card.prompt}
                  onChoose={choose}
                />
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  );
}

export default AiPromptSuggestions;
