/**
 * AI Code Block — how an assistant hands you code.
 *
 * A white card with iOS-smoothed (squircle) 16px corners and a hairline
 * #d8dee9 edge, no shadow. A quiet #f7f9fb header holds file tabs with a
 * sliding 2px underline, the language, a soft-wrap toggle and a copy control
 * that swaps its label to "Copied" on a solid ink fill. Line numbers and a tiny
 * dependency-free highlighter render the code; lines write themselves in on
 * mount like a streamed reply, and long snippets fold behind a solid footer
 * bar with a "Show more" button.
 */
"use client";

import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Copy, FileCode, WrapText } from "lucide-react";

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

export interface AiCodeFile {
  name: string;
  language: string;
  code: string;
}

export interface AiCodeBlockProps {
  files?: AiCodeFile[];
  /** Stream lines in on mount. */
  animateIn?: boolean;
  /** Lines shown before folding behind "Show more". */
  maxLines?: number;
  /** Start with soft wrap enabled. */
  defaultWrap?: boolean;
  onCopy?: (code: string, file: AiCodeFile) => void;
  className?: string;
}

const DEFAULT_FILES: AiCodeFile[] = [
  {
    name: "useSpring.ts",
    language: "TypeScript",
    code: `import { useEffect, useState } from "react";

// Ease a number toward its target with a damped spring
export function useSpring(target: number, stiffness = 170) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      setValue((v) => v + (target - v) * (stiffness / 1000));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, stiffness]);

  return value;
}`,
  },
  {
    name: "Card.tsx",
    language: "TSX",
    code: `export function Card({ title }: { title: string }) {
  const lift = useSpring(hovered ? -4 : 0);

  return (
    <div style={{ transform: \`translateY(\${lift}px)\` }}>
      <h3 className="card-title">{title}</h3>
    </div>
  );
}`,
  },
];

const KEYWORDS = new Set([
  "import", "from", "export", "default", "function", "return", "const", "let", "var",
  "if", "else", "for", "while", "new", "type", "interface", "extends", "async", "await",
  "true", "false", "null", "undefined", "class", "this", "typeof", "as",
]);

type Token = { text: string; kind: "plain" | "keyword" | "string" | "comment" | "number" | "tag" | "fn" };

const TOKEN_RE =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)/g;

function tokenize(line: string): Token[] {
  const tokens: Token[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN_RE)) {
    const start = m.index ?? 0;
    if (start > last) tokens.push({ text: line.slice(last, start), kind: "plain" });
    const [full, comment, str, tag, num, fn, word] = m;
    if (comment) tokens.push({ text: full, kind: "comment" });
    else if (str) tokens.push({ text: full, kind: "string" });
    else if (tag) tokens.push({ text: full, kind: "tag" });
    else if (num) tokens.push({ text: full, kind: "number" });
    else if (fn) tokens.push({ text: full, kind: KEYWORDS.has(fn) ? "keyword" : "fn" });
    else if (word) tokens.push({ text: full, kind: KEYWORDS.has(word) ? "keyword" : "plain" });
    last = start + full.length;
  }
  if (last < line.length) tokens.push({ text: line.slice(last), kind: "plain" });
  return tokens;
}

const TOKEN_CLASS: Record<Token["kind"], string> = {
  plain: "text-[#1f2123]",
  keyword: "font-semibold text-[#1f2123]",
  string: "text-[#00963d]",
  comment: "text-[#62646a] italic",
  number: "text-[#1566e5]",
  tag: "text-[#1566e5]",
  fn: "font-medium text-[#1f2123]",
};

const EASE = [0.22, 1, 0.36, 1] as const;

const SWAP_SHOWN = { y: 0, opacity: 1, filter: "blur(0px)" };
const SWAP_ABOVE = { y: -12, opacity: 0, filter: "blur(5px)" };
const SWAP_BELOW = { y: 12, opacity: 0, filter: "blur(5px)" };

function CodeTab({
  file,
  isActive,
  indicatorId,
  onSelect,
}: {
  file: AiCodeFile;
  isActive: boolean;
  indicatorId: string;
  onSelect: () => void;
}) {
  const { ref: washRef, box: washBox, style: washStyle } = useSquircle<HTMLSpanElement>(10);

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      className={cn(
        "group relative flex shrink-0 cursor-pointer items-center px-[12px] outline-none",
        isActive ? "text-[#1f2123]" : "text-[#62646a] hover:text-[#1f2123]"
      )}
    >
      <span
        ref={washRef}
        aria-hidden
        style={washStyle}
        className="absolute inset-x-[4px] inset-y-[8px] bg-transparent transition-colors duration-[220ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[#1f2123]/[0.08] group-hover:duration-[160ms]"
      >
        <SquircleStroke
          box={washBox}
          radius={10}
          width={1.5}
          className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
        />
      </span>
      <span className="relative flex items-center gap-[8px] text-[13px] font-medium leading-[19.5px] transition-colors duration-200">
        <FileCode className="size-[14px]" strokeWidth={2} />
        {file.name}
      </span>
      {isActive && (
        <motion.span
          layoutId={indicatorId}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className="absolute inset-x-[12px] bottom-0 h-[2px] rounded-full bg-[#1f2123]"
        />
      )}
    </button>
  );
}

export function AiCodeBlock({
  files = DEFAULT_FILES,
  animateIn = true,
  maxLines = 14,
  defaultWrap = false,
  onCopy,
  className,
}: AiCodeBlockProps) {
  const uid = useId();
  const reduceMotion = useReducedMotion();
  const list = files.length > 0 ? files : DEFAULT_FILES;
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(defaultWrap);
  const [expanded, setExpanded] = useState(false);
  // Stagger unfolded lines only when "Show more" is pressed after the stream
  // finished; mid-stream they simply follow the stream tick.
  const [staggerUnfold, setStaggerUnfold] = useState(false);
  const [revealed, setRevealed] = useState(0);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const file = list[Math.min(active, list.length - 1)];
  const lines = useMemo(() => file.code.split("\n"), [file.code]);
  const highlighted = useMemo(() => lines.map(tokenize), [lines]);
  const foldable = lines.length > maxLines;
  const visibleLines = foldable && !expanded ? highlighted.slice(0, maxLines) : highlighted;
  const streamLines = animateIn && !reduceMotion;
  const shownCount = streamLines ? revealed : Infinity;

  // Restart the line stream whenever the active file changes
  const [streamedFile, setStreamedFile] = useState(active);
  if (streamedFile !== active) {
    setStreamedFile(active);
    setRevealed(0);
  }

  // Stream lines in whenever the file changes
  useEffect(() => {
    if (!streamLines) return;
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setRevealed(n);
      if (n >= lines.length) clearInterval(t);
    }, 45);
    return () => clearInterval(t);
  }, [active, streamLines, lines.length]);

  useEffect(
    () => () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    },
    []
  );

  const copy = async () => {
    onCopy?.(file.code, file);
    try {
      await navigator.clipboard?.writeText(file.code);
    } catch {
      // Clipboard blocked — still give visual confirmation
    }
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  const { ref: blockRef, box: blockBox, style: blockStyle } = useSquircle<HTMLDivElement>(16);
  const { ref: wrapRef, box: wrapBox, style: wrapStyle } = useSquircle<HTMLButtonElement>(8);
  const { ref: copyRef, box: copyBox, style: copyStyle } = useSquircle<HTMLButtonElement>(8);
  const { ref: foldRef, box: foldBox, style: foldStyle } = useSquircle<HTMLButtonElement>(8);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={blockRef}
        style={blockStyle}
        className={cn(
          "relative w-full max-w-[560px] overflow-hidden bg-white font-['Plus_Jakarta_Sans',sans-serif] tracking-normal text-[#1f2123]",
          className
        )}
      >
        <SquircleStroke box={blockBox} radius={16} className="stroke-[#d8dee9]" />

        {/* Header */}
        <div className="flex h-[44px] items-center justify-between gap-[8px] border-b border-[#eef1f4] bg-[#f7f9fb] px-[8px]">
          <div
            role="tablist"
            aria-label="Files"
            className="flex min-w-0 items-stretch self-stretch overflow-x-auto [scrollbar-width:none]"
          >
            {list.map((f, i) => (
              <CodeTab
                key={f.name}
                file={f}
                isActive={i === active}
                indicatorId={`${uid}-tab`}
                onSelect={() => {
                  setActive(i);
                  setExpanded(false);
                }}
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-[4px]">
            <span className="mr-[4px] hidden text-[12px] font-medium leading-[16px] text-[#62646a] sm:inline">
              {file.language}
            </span>
            <motion.button
              ref={wrapRef}
              type="button"
              onClick={() => setWrap((w) => !w)}
              aria-pressed={wrap}
              aria-label="Toggle soft wrap"
              title="Soft wrap"
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={wrapStyle}
              className={cn(
                "group relative grid size-[28px] cursor-pointer place-items-center outline-none transition-colors duration-200",
                wrap
                  ? "bg-[#f1f3f6] text-[#1f2123]"
                  : "text-[#62646a] hover:bg-[#f1f3f6] hover:text-[#1f2123]"
              )}
            >
              <SquircleStroke
                box={wrapBox}
                radius={8}
                width={1.5}
                className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
              />
              <WrapText className="size-[16px]" strokeWidth={2} />
            </motion.button>
            <motion.button
              ref={copyRef}
              type="button"
              onClick={copy}
              aria-label={copied ? "Copied" : "Copy code"}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={copyStyle}
              className={cn(
                "group relative flex h-[28px] cursor-pointer items-center gap-[4px] px-[8px] text-[13px] font-medium leading-[19.5px] outline-none transition-colors duration-200",
                copied
                  ? "bg-[#111] text-white hover:bg-[#222]"
                  : "text-[#62646a] hover:bg-[#f1f3f6] hover:text-[#1f2123]"
              )}
            >
              <SquircleStroke
                box={copyBox}
                radius={8}
                width={1.5}
                className={cn(
                  "stroke-transparent",
                  copied ? "group-focus-visible:stroke-white/70" : "group-focus-visible:stroke-[#1f2123]"
                )}
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? "c" : "n"}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="grid place-items-center"
                >
                  {copied ? (
                    <Check className="size-[14px]" strokeWidth={2.2} />
                  ) : (
                    <Copy className="size-[14px]" strokeWidth={2} />
                  )}
                </motion.span>
              </AnimatePresence>
              {/* Both labels share one grid cell, so the button keeps a fixed
                  width and only the text swaps — no layout size animation. */}
              <span aria-hidden className="grid">
                <motion.span
                  initial={false}
                  animate={copied ? SWAP_ABOVE : SWAP_SHOWN}
                  transition={{ duration: 0.48, ease: EASE }}
                  className="[grid-area:1/1]"
                >
                  Copy
                </motion.span>
                <motion.span
                  initial={false}
                  animate={copied ? SWAP_SHOWN : SWAP_BELOW}
                  transition={{ duration: 0.48, ease: EASE }}
                  className="[grid-area:1/1]"
                >
                  Copied
                </motion.span>
              </span>
            </motion.button>
          </div>
        </div>

        {/* Code body */}
        <pre
          className={cn(
            "m-0 max-h-[520px] overflow-auto py-[12px] font-mono text-[13px] leading-[22px] [scrollbar-width:thin]",
            wrap ? "whitespace-pre-wrap [overflow-wrap:anywhere]" : "whitespace-pre"
          )}
        >
          <code className={cn("block", !wrap && "min-w-max")}>
            {visibleLines.map((tokens, i) => {
              const isShown = i < shownCount;
              // Lines uncovered by "Show more" rise in with a short stagger
              const unfolding = foldable && expanded && i >= maxLines && isShown;
              return (
                <motion.span
                  key={`${active}-${i}`}
                  initial={unfolding ? { opacity: 0, x: 0, y: 6 } : false}
                  animate={{
                    opacity: isShown ? 1 : 0,
                    x: isShown ? 0 : -4,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.22,
                    ease: EASE,
                    delay: unfolding && staggerUnfold ? Math.min(i - maxLines, 12) * 0.022 : 0,
                  }}
                  className={cn("flex", wrap && "min-w-0")}
                >
                  <span
                    aria-hidden
                    className="sticky left-0 w-[40px] shrink-0 select-none bg-white pr-[12px] text-right text-[#b0b7c3] tabular-nums"
                  >
                    {i + 1}
                  </span>
                  <span className={cn("pr-[16px]", wrap && "min-w-0 flex-1")}>
                    {tokens.length === 0
                      ? " "
                      : tokens.map((t, ti) => (
                          <span key={ti} className={TOKEN_CLASS[t.kind]}>
                            {t.text}
                          </span>
                        ))}
                  </span>
                </motion.span>
              );
            })}
          </code>
        </pre>

        {/* Fold footer — a solid bar, not a fade */}
        {foldable && (
          <div className="flex justify-center border-t border-[#eef1f4] bg-white p-[8px]">
            <motion.button
              ref={foldRef}
              type="button"
              onClick={() => {
                setStaggerUnfold(!streamLines || revealed >= lines.length);
                setExpanded((e) => !e);
              }}
              aria-expanded={expanded}
              whileTap={{ scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              style={foldStyle}
              className="group relative flex h-[32px] cursor-pointer items-center gap-[4px] bg-white px-[12px] text-[13px] font-medium leading-[19.5px] text-[#505253] outline-none transition-colors duration-200 hover:bg-[#f7f9fb] hover:text-[#1f2123]"
            >
              <SquircleStroke
                box={foldBox}
                radius={8}
                className="stroke-[#d8dee9] group-hover:stroke-[#b0b7c3]"
              />
              <SquircleStroke
                box={foldBox}
                radius={8}
                width={1.5}
                className="stroke-transparent group-focus-visible:stroke-[#1f2123]"
              />
              {expanded ? "Show less" : `Show ${lines.length - maxLines} more lines`}
              <motion.span
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                className="grid"
              >
                <ChevronDown className="size-[14px]" strokeWidth={2.2} />
              </motion.span>
            </motion.button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default AiCodeBlock;
